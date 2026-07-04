import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { gemini, getGeminiModel } from "@clients/geminiClient";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface JobConfig {
  title: string;
  role: string;
  difficulty: string;
  topicsToCover: string[];
  systemPrompt: string;
}

export interface GeneratedQuestion {
  stream: AsyncIterable<string>;
  questionId: string;
  topic: string;
}

// ── Prompt ────────────────────────────────────────────────────────────────────

const INTRO_PROMPT = fs.readFileSync(
  path.join(process.cwd(), "src/prompts/intro.txt"),
  "utf-8",
);

// ── Service ───────────────────────────────────────────────────────────────────

export async function generateIntroQuestion(
  job: JobConfig,
): Promise<GeneratedQuestion> {
  const response = await gemini.models.generateContentStream({
    model: getGeminiModel(),
    config: {
      systemInstruction: INTRO_PROMPT,
      responseMimeType: "text/plain", // plain text for streaming
    },
    contents: JSON.stringify({
      role: job.role,
      difficulty: job.difficulty,
      topics_to_cover: job.topicsToCover,
    }),
  });

  return {
    questionId: randomUUID(),
    topic: "introduction",
    stream: toTextStream(response),
  };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

async function* toTextStream(
  response: AsyncIterable<{ text?: string }>,
): AsyncIterable<string> {
  for await (const chunk of response) {
    if (chunk.text) yield chunk.text;
  }
}
