import fs from "fs";
import path from "path";
import { gemini, getGeminiModel } from "@clients/geminiClient";

// ── Types ─────────────────────────────────────────────────────────────────────

export type Intent = "answer" | "clarification" | "off_topic";

export interface DetectIntentInput {
  currentQuestion: string;
  candidateMessage: string;
  wasInterrupted: boolean;
}

export interface IntentResult {
  intent: Intent;
  responseStream?: AsyncIterable<string>; // present for clarification + off_topic
  shortenedQuestion?: string; // present if wasInterrupted + answer
}

// ── Prompt ────────────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = fs.readFileSync(
  path.join(process.cwd(), "src/prompts/interviewer.txt"),
  "utf-8",
);

// ── Service ───────────────────────────────────────────────────────────────────

export async function detectIntent(
  input: DetectIntentInput,
): Promise<IntentResult> {
  // if interrupted — we only need shortened question, no full evaluation
  if (input.wasInterrupted) {
    return handleInterrupted(input);
  }

  const response = await gemini.models.generateContent({
    model: getGeminiModel(),
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
    },
    contents: JSON.stringify({
      current_question: input.currentQuestion,
      candidate_message: input.candidateMessage,
      was_interrupted: false,
      // minimal fields — full fields sent in evaluator
      intent_only: true, // signals LLM to only classify intent
    }),
  });

  const parsed = JSON.parse(response.text ?? "{}");
  const intent: Intent = parsed.intent ?? "answer";

  // clarification or off_topic — stream the response back
  if (intent === "clarification" || intent === "off_topic") {
    const responseText: string =
      intent === "clarification"
        ? parsed.clarification_response
        : parsed.redirect_response;

    return {
      intent,
      responseStream: textToStream(responseText),
    };
  }

  // answer — pass to evaluator
  return { intent: "answer" };
}

// ── Interrupted handler ───────────────────────────────────────────────────────

async function handleInterrupted(
  input: DetectIntentInput,
): Promise<IntentResult> {
  const response = await gemini.models.generateContent({
    model: getGeminiModel(),
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
    },
    contents: JSON.stringify({
      current_question: input.currentQuestion,
      candidate_message: "[INTERRUPTED]",
      was_interrupted: true,
    }),
  });

  const parsed = JSON.parse(response.text ?? "{}");
  const shortenedQuestion: string =
    parsed.shortened_question ?? input.currentQuestion;

  return {
    intent: "answer",
    shortenedQuestion,
  };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

async function* textToStream(text: string): AsyncIterable<string> {
  yield text;
}
