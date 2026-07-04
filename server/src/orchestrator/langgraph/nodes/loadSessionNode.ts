import { InterviewState } from "../interviewState";
import { InterviewSessionModel } from "@models/interview-session.model";
import { NotFoundError } from "@shared/errors";

export async function loadSessionNode(
  state: InterviewState,
): Promise<Partial<InterviewState>> {
  // only load what InterviewSessionModel owns
  // flow state (currentQuestion, topicsCovered etc)
  // already in checkpointed state — no need to read from DB
  const session = await InterviewSessionModel.findById(
    state.sessionId,
  ).populate("jobId");

  if (!session) {
    throw new NotFoundError("Session not found", "SESSION_NOT_FOUND");
  }

  const job = session.jobId as any;

  return {
    // from InterviewSession — ownership + config
    maxQuestions: session.maxQuestions,
    questionCount: session.questionCount,

    // from Job — interview config
    role: job.role,
    difficulty: job.difficulty,
    mustAskTopics: job.mustAskTopics ?? [],

    // only set on first turn — checkpointer has these on subsequent turns
    // if state already has them checkpointer value wins
    currentQuestion: state.currentQuestion ?? null,
    currentTopic: state.currentTopic ?? null,
    currentQuestionId: state.currentQuestionId ?? null,
    remainingTopics: state.remainingTopics.length
      ? state.remainingTopics
      : (job.topicsToCover ?? []),
    topicsCovered: state.topicsCovered.length ? state.topicsCovered : [],
    conversationSummary: session.conversationSummary || state.conversationSummary || "",
    wasInterrupted: state.wasInterrupted ?? false,
  };
}
