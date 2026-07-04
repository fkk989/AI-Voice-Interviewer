import fs from "fs";
import path from "path";
import { gemini, getGeminiModel } from "@clients/geminiClient";
import { z } from "zod";

// ── Schema ────────────────────────────────────────────────────────────────────

const finalEvaluationSchema = z.object({
  overallScore: z.number(),
  technicalScore: z.number(),
  communicationScore: z.number(),
  problemSolvingScore: z.number(),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  recommendations: z.array(z.string()),
  hiringRecommendation: z.enum([
    "STRONG_YES",
    "YES",
    "MAYBE",
    "NO",
    "STRONG_NO",
  ]),
  summary: z.string(),
});

export type FinalEvaluation = z.infer<typeof finalEvaluationSchema>;

// ── Types ─────────────────────────────────────────────────────────────────────

export interface PerQuestionEvaluation {
  question: string;
  answer: string;
  score?: number;
  depth?: string;
  strengths?: string[];
  weaknesses?: string[];
}

export interface FinalEvaluatorInput {
  role: string;
  difficulty: string;
  conversationSummary: string;
  perQuestionEvaluations: PerQuestionEvaluation[];
  topicsCovered: string[];
}

// ── Prompt ────────────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = fs.readFileSync(
  path.join(process.cwd(), "src/prompts/final-evaluation.txt"),
  "utf-8",
);

// ── Service ───────────────────────────────────────────────────────────────────

export async function generateFinalEvaluation(
  input: FinalEvaluatorInput,
): Promise<FinalEvaluation> {
  const response = await gemini.models.generateContent({
    model: getGeminiModel(),
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
    },
    contents: JSON.stringify({
      role: input.role,
      difficulty: input.difficulty,
      topics_covered: input.topicsCovered,
      conversation_summary: input.conversationSummary,
      per_question_evaluations: input.perQuestionEvaluations,
    }),
  });

  const parsed = finalEvaluationSchema.safeParse(
    JSON.parse(response.text ?? "{}"),
  );

  if (!parsed.success) {
    throw new Error("Invalid final evaluation response from LLM");
  }

  return parsed.data;
}
