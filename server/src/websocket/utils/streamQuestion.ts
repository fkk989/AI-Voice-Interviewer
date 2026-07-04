// src/websocket/utils/streamQuestion.ts

import { ClientContext } from "@websocket/types";
import { sendMessage } from "@websocket/wsServer";

export async function streamQuestion(
  context: ClientContext,
  textStream: AsyncIterable<string>, // ← stream from LLM, not full text
  type:
    | "interview.question_sentence"
    | "interview.question_shortened"
    | "interview.clarification" = "interview.question_sentence",
  questionId: string,
): Promise<string> {
  // ← returns full text for saving
  const controller = new AbortController();
  context.session!.streamController = controller;
  let buffer = "";
  let fullText = "";

  for await (const chunk of textStream) {
    if (controller.signal.aborted) break;

    buffer += chunk;
    fullText += chunk;

    // extract complete sentences from buffer
    const { sentences, remainder } = extractSentences(buffer);

    for (const sentence of sentences) {
      if (controller.signal.aborted) break;

      sendMessage(context.socket, {
        type,
        payload: { text: sentence, questionId },
      });
    }

    buffer = remainder;
  }

  // flush any remaining text
  if (buffer.trim() && !controller.signal.aborted) {
    sendMessage(context.socket, {
      type,
      payload: { text: buffer.trim(), questionId },
    });
  }

  if (!controller.signal.aborted) {
    sendMessage(context.socket, {
      type: "interview.question_end",
      payload: { questionCount: context.session!.questionCount, questionId },
    });
  }

  context.session!.streamController = null;
  return fullText;
}

function extractSentences(text: string): {
  sentences: string[];
  remainder: string;
} {
  const sentenceRegex = /[^.!?]*[.!?]+\s*/g;
  const sentences: string[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(sentenceRegex)) {
    sentences.push(match[0].trim());
    lastIndex = match.index! + match[0].length;
  }

  return {
    sentences,
    remainder: text.slice(lastIndex),
  };
}
