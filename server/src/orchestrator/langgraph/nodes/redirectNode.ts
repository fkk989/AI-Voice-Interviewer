import { InterviewState } from "../interviewState";

export async function redirectNode(
  state: InterviewState,
): Promise<Partial<InterviewState>> {
  // responseText already set by detectIntentNode
  // just pass through — WebSocket handler streams it
  return {
    responseText: state.responseText,
    isComplete:   false,
  };
}