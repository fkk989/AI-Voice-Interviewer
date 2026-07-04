import { ClientContext, SocketMessage } from "@websocket/types";
import { sendMessage, sendError } from "@websocket/wsServer";
import { streamQuestion } from "@websocket/utils/streamQuestion";
import { streamResponse } from "@websocket/utils/streamResponse";
import { getInterviewGraph } from "@orchestrator/langgraph/interviewGraph";
import { interviewQueue } from "@app/queues/interview.queue";
import { Role } from "@shared/constants";
import { GuestSessionModel } from "@models/guest-session.model";

export async function handleAnswer(
  context: ClientContext,
  message: SocketMessage,
): Promise<void> {
  const { session, socket, user } = context;

  // 1. validate
  const answer = message.payload?.text as string | undefined;
  if (!answer?.trim()) {
    sendError(socket, "Answer text is required");
    return;
  }

  // 2. guard
  if (session!.status !== "ONGOING") {
    sendError(socket, `Cannot answer in session status: ${session!.status}`);
    return;
  }

  // 3. abort active stream
  if (session!.streamController) {
    session!.streamController.abort();
    session!.streamController = null;
  }

  try {
    const graph = await getInterviewGraph();

    // 4. invoke graph — pass full session context
    //    first turn: no checkpointer state → uses these values
    //    subsequent turns: loadSessionNode uses checkpointed state
    //    passing here keeps context.session + checkpointer in sync
    const finalState = await graph.invoke(
      {
        sessionId: session!.sessionId,
        candidateMessage: answer,
        currentQuestion: session!.currentQuestion,
        currentQuestionId: session!.currentQuestionId,
        currentTopic: session!.currentTopic,
        questionCount: session!.questionCount,
        remainingTopics: session!.remainingTopics,
        topicsCovered: session!.topicsCovered,
        questionsCovered: session!.questionsCovered,
        conversationSummary: session!.conversationSummary,
        wasInterrupted: session!.wasInterrupted,
        abortController: session!.streamController!,
      },
      { configurable: { thread_id: session!.sessionId } },
    );

    // 5. route based on final state

    // ── Clarification / off_topic ─────────────────────────────────────────
    if (
      finalState.intent === "clarification" ||
      finalState.intent === "off_topic"
    ) {
      await streamResponse(
        context,
        textToStream(finalState.responseText!),
        "interview.clarification",
      );
      return;
    }

    // ── Interrupted ───────────────────────────────────────────────────────
    if (finalState.shortenedQuestion) {
      session!.wasInterrupted = true;
      await streamResponse(
        context,
        textToStream(finalState.shortenedQuestion),
        "interview.question_shortened",
      );
      return;
    }

    // ── Complete ──────────────────────────────────────────────────────────
    if (finalState.isComplete) {
      session!.status = "COMPLETED";
      sendMessage(socket, {
        type: "interview.completed",
        payload: {
          message: "Interview completed. Request your results when ready.",
          questionCount: session!.questionCount,
        },
      });

      console.log("finalEvaluation user: ", user) 
      // fire final evaluation job
      await interviewQueue.finalEvaluation({
        sessionId: session!.sessionId,
        userId: user!.userId,
        role: user!.role,
        isGuest: user!.role === Role.GUEST,
        email: user!.email,
      });
      return;
    }

    // ── Next question ─────────────────────────────────────────────────────
    const fullText = await streamQuestion(
      context,
      textToStream(finalState.nextQuestionText!),
      "interview.question_sentence",
      finalState.nextQuestionId || "",
    );

    // 6. sync context.session with graph output
    session!.wasInterrupted = false;
    session!.questionCount = finalState.questionCount + 1;
    session!.currentQuestion = fullText;
    session!.currentQuestionFull = fullText;
    session!.currentQuestionId = finalState.nextQuestionId!;
    session!.currentTopic = finalState.nextTopic!;
    session!.questionsCovered = [...session!.questionsCovered, fullText];
    session!.topicsCovered = finalState.topicsCovered;
    session!.remainingTopics = finalState.remainingTopics;
    session!.conversationSummary =
      finalState.conversationSummary ?? session!.conversationSummary;
  } catch (err) {
    console.error("[handleAnswer] error:", err);
    sendError(socket, "Failed to process your answer, please try again");
  }
}

async function* textToStream(text: string): AsyncIterable<string> {
  yield text;
}
