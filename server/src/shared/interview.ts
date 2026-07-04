import { InterviewState } from "@orchestrator/langgraph/interviewState";
import { z } from "zod";

export const answerDepthSchema = z.enum([
  "very_shallow",
  "shallow",
  "medium",
  "high",
]);

export const answerConfidenceSchema = z.enum(["low", "medium", "high"]);

export const answerCommunicationSchema = z.enum(["vague", "clear", "strong"]);

export const interviewActionSchema = z.enum([
  "FOLLOW_UP",
  "NEW_QUESTION",
  "NEW_TOPIC",
  "CHANGE_TOPIC",
  "CLARIFY",
  "INCREASE_DIFFICULTY",
]);

export const evaluateAnswerInputSchema = z.object({
  role: z.string().min(1),
  difficulty: z.string().min(1),
  current_topic: z.string().min(1),
  previous_question: z.string().min(1),
  candidate_answer: z.string().min(1),
  conversation_summary: z.string().min(1),
  remaining_topics: z.array(z.string()),
  topics_covered: z.array(z.string()),
  questions_covered: z.array(z.string()),
});

export const evaluationSchema = z.object({
  score: z.number().int().min(1).max(10),
  depth: answerDepthSchema,
  confidence: answerConfidenceSchema,
  communication: answerCommunicationSchema,
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
});

export const decisionSchema = z.object({
  action: interviewActionSchema,
  reason: z.string(),
  next_topic: z.string(),
});

export const evaluateAnswerOutputSchema = z.object({
  evaluation: evaluationSchema,
  decision: decisionSchema,
  next_question: z.string().min(1),
});

export type EvaluateAnswerInput = z.infer<typeof evaluateAnswerInputSchema>;
export type Evaluation = z.infer<typeof evaluationSchema>;
export type Decision = z.infer<typeof decisionSchema>;
export type EvaluateAnswerOutput = z.infer<typeof evaluateAnswerOutputSchema>;

type GraphNode = (state: InterviewState) => Promise<Partial<InterviewState>>;

export type NodeRegistryItem = {
  key: string;
  node: GraphNode;
};

export type NodeRegistry = Record<string, NodeRegistryItem>;
