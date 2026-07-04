import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { gemini, getGeminiModel } from "@clients/geminiClient";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface EvaluateInput {
  sessionId: string;
  currentQuestion: string;
  currentTopic: string;
  candidateAnswer: string;
  wasInterrupted: boolean;
  questionCount: number;
  maxQuestions: number;
  mustAskTopics: string[];
  remainingTopics: string[];
  topicsCovered: string[];
  questionsCovered: string[];
  conversationSummary: string;
  role: string;
  difficulty: string;
}

export interface Evaluation {
  score: number;
  depth: "very_shallow" | "shallow" | "medium" | "high";
  confidence: "low" | "medium" | "high";
  communication: "vague" | "clear" | "strong";
  strengths: string[];
  weaknesses: string[];
}

export interface Decision {
  action:
    | "FOLLOW_UP"
    | "NEW_TOPIC"
    | "CHANGE_TOPIC"
    | "CLARIFY"
    | "INCREASE_DIFFICULTY";
  reason: string;
  next_topic: string;
}

export interface NextQuestion {
  stream: AsyncIterable<string>;
  questionId: string;
  topic: string;
}

export interface EvalResult {
  evaluation: Evaluation;
  decision: Decision;
  nextQuestion: NextQuestion;
  topicCovered: string;
  isComplete: boolean;
}

// ── Prompt ────────────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = fs.readFileSync(
  path.join(process.cwd(), "src/prompts/interviewer.txt"),
  "utf-8",
);

// ── Service ───────────────────────────────────────────────────────────────────

export async function evaluateAndGenerateNext(
  input: EvaluateInput,
): Promise<EvalResult> {
  // single LLM call — evaluate + generate next question in one shot
  const evalResponse = await gemini.models.generateContent({
    model: getGeminiModel(),
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
    },
    contents: JSON.stringify(buildPromptInput(input)),
  });

  const parsed = JSON.parse(evalResponse.text ?? "{}");

  const evaluation: Evaluation = parsed.evaluation;
  const decision: Decision = parsed.decision;
  const isComplete: boolean = parsed.is_complete ?? false;
  const nextQuestionText: string = parsed.next_question;

  return {
    evaluation,
    decision,
    topicCovered: input.currentTopic,
    isComplete,
    nextQuestion: {
      questionId: randomUUID(),
      topic: decision.next_topic,
      stream: toPlainTextStream(nextQuestionText),
    },
  };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildPromptInput(input: EvaluateInput) {
  return {
    role: input.role,
    difficulty: input.difficulty,
    current_topic: input.currentTopic,
    current_question: input.currentQuestion,
    candidate_message: input.candidateAnswer,
    was_interrupted: input.wasInterrupted,
    question_count: input.questionCount,
    max_questions: input.maxQuestions,
    must_ask_topics: input.mustAskTopics,
    remaining_topics: input.remainingTopics,
    topics_covered: input.topicsCovered,
    questions_covered: input.questionsCovered,
    conversation_summary: input.conversationSummary,
  };
}

async function* toPlainTextStream(text: string): AsyncIterable<string> {
  yield text;
}
