import { Annotation } from "@langchain/langgraph";
import { Evaluation, Decision } from "@app/services/llm/evaluator";

export const InterviewGraphState = Annotation.Root({
  // ── Input ───────────────────────────────────────────────────────────────
  sessionId: Annotation<string>(),
  candidateMessage: Annotation<string>(),

  // ── Session context (loaded by loadSessionNode) ─────────────────────────
  currentQuestion: Annotation<string | null>(),
  currentQuestionId: Annotation<string | null>(),
  currentTopic: Annotation<string | null>(),
  role: Annotation<string>(),
  difficulty: Annotation<string>(),
  questionCount: Annotation<number>(),
  maxQuestions: Annotation<number>(),
  mustAskTopics: Annotation<string[]>(),
  remainingTopics: Annotation<string[]>(),
  topicsCovered: Annotation<string[]>(),
  questionsCovered: Annotation<string[]>(),
  conversationSummary: Annotation<string>(),
  wasInterrupted: Annotation<boolean>(),

  // ── Node outputs ────────────────────────────────────────────────────────
  intent: Annotation<"answer" | "clarification" | "off_topic" | null>(),
  evaluation: Annotation<Evaluation | null>(),
  decision: Annotation<Decision | null>(),
  nextQuestionText: Annotation<string | null>(),
  nextQuestionId: Annotation<string | null>(),
  nextTopic: Annotation<string | null>(),
  responseText: Annotation<string | null>(), // clarification or redirect text
  shortenedQuestion: Annotation<string | null>(),
  isComplete: Annotation<boolean>(),
  abortController: Annotation<AbortController>()
});

export type InterviewState = typeof InterviewGraphState.State;
