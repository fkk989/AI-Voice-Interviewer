import { InterviewSessionModel } from "@models/interview-session.model";
import { InterviewState } from "../interviewState";
import { shortenQuestion } from "@app/services/llm/questionShortener";

export async function shortenQuestionNode(
  state: InterviewState,
): Promise<Partial<InterviewState>> {
  // shortenedQuestion may already be set by detectIntentNode
  // if not — call LLM directly

  const shortened =
    state.shortenedQuestion ?? (await shortenQuestion(state.currentQuestion!));

  return {
    shortenedQuestion: shortened,
    isComplete: false,
  };
}
