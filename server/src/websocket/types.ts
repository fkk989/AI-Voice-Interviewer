import WebSocket from "ws";
import { AuthPayload } from "@middleware/auth";
import { InterviewStatus } from "@shared/constants";

// ── Client Context ────────────────────────────────────────────────────────────

export interface ClientContext {
  clientId: string;
  connectedAt: Date;
  socket: WebSocket;
  user?: AuthPayload; // set after auth
  session?: SessionContext; // set after session load
}

export interface SessionContext {
  sessionId: string;
  jobId: string;
  currentQuestionId: string | null;
  role: string; // ← new
  difficulty: string; // ← new
  status: InterviewStatus;
  questionCount: number;
  maxQuestions: number;
  currentQuestion: string | null;
  currentQuestionFull: string | null;
  currentTopic: string | null; // ← new
  mustAskTopics: string[]; // ← new
  remainingTopics: string[]; // ← new
  topicsCovered: string[]; // ← new
  questionsCovered: string[]; // ← new
  conversationSummary: string; // ← new
  wasInterrupted: boolean;
  streamController: AbortController | null;
}

// ── Message Types ─────────────────────────────────────────────────────────────

// client → server
export type ClientMessageType =
  | "interview.answer"
  | "interview.interrupt"
  | "interview.ping";

// server → client
export type ServerMessageType =
  | "interview.question_sentence" // streamed sentence by sentence
  | "interview.question_end" // stream complete
  | "interview.question_shortened" // after interruption
  | "interview.clarification" // clarification response
  | "interview.completed" // all questions done
  | "interview.error" // something went wrong
  | "interview.pong"; // keepalive ack

// ── Socket Messages ───────────────────────────────────────────────────────────

export interface SocketMessage {
  type: ClientMessageType | ServerMessageType;
  requestId?: string;
  payload?: Record<string, unknown>;
}

// ── WebSocket Dependencies ────────────────────────────────────────────────────

export interface WebSocketDependencies {
  onClientConnect?: (
    context: ClientContext,
    sessionId: string,
  ) => Promise<void>;
  onClientMessage: (
    context: ClientContext,
    message: SocketMessage,
  ) => Promise<void>;
  onClientDisconnect?: (
    context: ClientContext,
    info: { code: number; reason: string },
  ) => Promise<void>;
}
