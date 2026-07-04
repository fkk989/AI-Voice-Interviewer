import { InterviewState } from "../interviewState";
import { interviewQueue } from "@app/queues/interview.queue";

const SUMMARY_UPDATE_EVERY = 4;

export async function generateNextQuestionNode(
  state: InterviewState,
): Promise<Partial<InterviewState>> {
  // fire async jobs — checkpointer handles flow state
  // BullMQ only saves message + evaluation history

  // save candidate answer
  void interviewQueue.saveMessage({
    sessionId: state.sessionId,
    role: "CANDIDATE",
    content: state.candidateMessage,
    topic: state.currentTopic ?? "",
    questionId: state.currentQuestionId ?? undefined,
    isClarification: false,
    isSkipped: state.candidateMessage === "[SKIPPED]",
    interruptionDetected: state.wasInterrupted,
  });

  // save AI next question
  void interviewQueue.saveMessage({
    sessionId: state.sessionId,
    role: "AI",
    content: state.nextQuestionText!,
    topic: state.nextTopic ?? "",
    questionId: state.nextQuestionId ?? undefined,
    isClarification: false,
    isSkipped: false,
    interruptionDetected: false,
  });

  void interviewQueue.saveEvaluation({
    sessionId: state.sessionId,
    questionId: state.currentQuestionId ?? "",
    evaluation: state.evaluation!,
  });

  // trigger summary update every N turns
  if (state.questionCount % SUMMARY_UPDATE_EVERY === 0) {
    void interviewQueue.updateSummary({
      sessionId: state.sessionId,
      messages: state.questionsCovered,
      evaluation: state.evaluation!,
      currentSummary: state.conversationSummary,
    });
  }

  // pass next question through state
  // checkpointer persists it automatically
  return {
    currentQuestion: state.nextQuestionText,
    currentQuestionId: state.nextQuestionId,
    currentTopic: state.nextTopic,
    topicsCovered:
      state.decision?.action === "NEW_TOPIC" ||
      state.decision?.action === "CHANGE_TOPIC"
        ? [...state.topicsCovered, state.nextTopic!]
        : state.topicsCovered,
    remainingTopics:
      state.decision?.action === "NEW_TOPIC" ||
      state.decision?.action === "CHANGE_TOPIC"
        ? state.remainingTopics.filter((t) => t !== state.nextTopic)
        : state.remainingTopics,
  };
}
