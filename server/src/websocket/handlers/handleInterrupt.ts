import { ClientContext, SocketMessage } from "@websocket/types";
import { sendMessage, sendError } from "@websocket/wsServer";
import { streamResponse } from "@websocket/utils/streamResponse";
import { getInterviewGraph } from "@orchestrator/langgraph/interviewGraph";

export async function handleInterrupt(
  context: ClientContext,
  message: SocketMessage,
): Promise<void> {
  const { session, socket } = context;

  // 1. abort active stream immediately
  if (session!.streamController) {
    session!.streamController.abort();
    session!.streamController = null;
  }

  // 2. no active question
  if (!session!.currentQuestionFull) {
    sendError(socket, "No active question to interrupt");
    return;
  }

  // 3. double interruption — skip question
  if (session!.wasInterrupted) {
    session!.wasInterrupted = false;

    sendMessage(socket, {
      type: "interview.question_end",
      payload: { skipped: true, questionCount: session!.questionCount },
    });

    // treat as skipped answer — run full graph turn
    await runGraphTurn(context, "[SKIPPED]");
    return;
  }

  try {
    // 4. run graph with [INTERRUPTED] — routes to shortenQuestionNode
    const graph = await getInterviewGraph();
    const finalState = await graph.invoke(
      {
        sessionId: session!.sessionId,
        candidateMessage: "[INTERRUPTED]",
        wasInterrupted: true,
        currentQuestion: session!.currentQuestion,
        currentQuestionId: session!.currentQuestionId,
        currentTopic: session!.currentTopic,
        questionCount: session!.questionCount,
        remainingTopics: session!.remainingTopics,
        topicsCovered: session!.topicsCovered,
        questionsCovered: session!.questionsCovered,
        conversationSummary: session!.conversationSummary,
      },
      { configurable: { thread_id: session!.sessionId } },
    );

    session!.wasInterrupted = true;

    await streamResponse(
      context,
      textToStream(finalState.shortenedQuestion!),
      "interview.question_shortened",
    );
  } catch (err) {
    console.error("[handleInterrupt] error:", err);

    // fallback — re-stream original
    await streamResponse(
      context,
      textToStream(session!.currentQuestionFull!),
      "interview.question_sentence",
    );
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

async function runGraphTurn(
  context: ClientContext,
  answer: string,
): Promise<void> {
  // reuse handleAnswer logic for skipped questions
  const { handleAnswer } = await import("./handleAnswer");
  await handleAnswer(context, {
    type: "interview.answer",
    payload: { text: answer },
  });
}

async function* textToStream(text: string): AsyncIterable<string> {
  yield text;
}
