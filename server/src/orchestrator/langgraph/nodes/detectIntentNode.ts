import { InterviewState } from "../interviewState";
import { detectIntent } from "@app/services/llm/intentDetector";

// TODO: ADD mistake intent to the intent detection so we can skipt it
export async function detectIntentNode(
  state: InterviewState,
): Promise<Partial<InterviewState>> {
  const result = await detectIntent({
    currentQuestion: state.currentQuestion!,
    candidateMessage: state.candidateMessage,
    wasInterrupted: state.wasInterrupted,
  });

  return {
    intent: result.intent,
    responseText: result.responseStream
      ? await streamToText(result.responseStream)
      : null,
    shortenedQuestion: result.shortenedQuestion ?? null,
  };
}

async function streamToText(stream: AsyncIterable<string>): Promise<string> {
  let text = "";
  for await (const chunk of stream) text += chunk;
  return text;
}
