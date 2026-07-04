// ── Queue Names ───────────────────────────────────────────────────────────────

import { MessageRole } from "@shared/constants";
import { Evaluation } from "./interview";

export const QUEUE_NAMES = {
  interview: "interview",
  email: "email",
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];

// ── Job Names ─────────────────────────────────────────────────────────────────

export const JOB_NAMES = {
  saveMessage: "saveMessage",
  saveEvaluation: "saveEvaluation",
  updateSession: "updateSession",
  updateSummary: "updateSummary",
  finalEvaluation: "finalEvaluation",
  sendResultsEmail: "sendResultsEmail",
  sendVerificationEmail: "sendVerificationEmail",
  sendOtpEmail: "sendOtpEmail",
  sendInviteEmail: "sendInviteEmail",
  sendGuestMagicLinkEmail: "sendGuestMagicLinkEmail",
  sendSessionAbandonedEmail: "sendSessionAbandonedEmail",
} as const;

export type JobName = (typeof JOB_NAMES)[keyof typeof JOB_NAMES];

// ── Interview Job Payloads ──────────────────────────────────────────────────────────────

export interface SaveMessagePayload {
  sessionId: string;
  role: MessageRole;
  content: string;
  topic: string;
  questionId?: string;
  isClarification: boolean;
  isSkipped: boolean;
  latencyMs?: number;
  interruptionDetected: boolean;
}

export interface SaveEvaluationPayload {
  sessionId: string;
  questionId: string;
  evaluation: {
    score: number;
    depth: string;
    confidence: string;
    communication: string;
    strengths: string[];
    weaknesses: string[];
  };
}

export interface UpdateSessionPayload {
  sessionId: string;
  topicCovered?: string;
  remainingTopics: string[];
  topicsCovered: string[];
  questionCount: number;
  candidateProfile?: {
    communication: string;
    technicalDepth: string;
    confidence: string;
    strengths: string[];
    weaknesses: string[];
  };
}

export interface UpdateSummaryPayload {
  sessionId: string;
  messages: string[];
  evaluation: Evaluation;
  currentSummary: string;
}

export interface FinalEvaluationPayload {
  sessionId: string;
  userId: string;
  role: string;
  isGuest: boolean;
  email: string;
}

export interface SendResultsEmailPayload {
  sessionId: string;
  email: string;
  name: string;
  jobTitle: string;
  isGuest: boolean;
  resultsToken?: string;
}

export type InterviewJobPayload =
  | ({ jobName: typeof JOB_NAMES.saveMessage } & SaveMessagePayload)
  | ({ jobName: typeof JOB_NAMES.saveEvaluation } & SaveEvaluationPayload)
  | ({ jobName: typeof JOB_NAMES.updateSession } & UpdateSessionPayload)
  | ({ jobName: typeof JOB_NAMES.updateSummary } & UpdateSummaryPayload)
  | ({ jobName: typeof JOB_NAMES.finalEvaluation } & FinalEvaluationPayload)
  | ({ jobName: typeof JOB_NAMES.sendResultsEmail } & SendResultsEmailPayload);

// ── Email job payloads ────────────────────────────────────────────────────────

export interface SendVerificationEmailPayload {
  email: string;
  token: string;
}

export interface SendOtpEmailPayload {
  email: string;
  otp: string;
}

export interface SendInviteEmailPayload {
  email: string;
  token: string;
  companyName: string;
}

export interface SendGuestMagicLinkEmailPayload {
  email: string;
  name: string;
  token: string;
  jobId: string;
}

export interface SendSessionAbandonedEmailPayload {
  email: string;
  name: string;
}

export type EmailJobPayload =
  | ({
      jobName: typeof JOB_NAMES.sendVerificationEmail;
    } & SendVerificationEmailPayload)
  | ({ jobName: typeof JOB_NAMES.sendOtpEmail } & SendOtpEmailPayload)
  | ({ jobName: typeof JOB_NAMES.sendInviteEmail } & SendInviteEmailPayload)
  | ({
      jobName: typeof JOB_NAMES.sendGuestMagicLinkEmail;
    } & SendGuestMagicLinkEmailPayload)
  | ({ jobName: typeof JOB_NAMES.sendResultsEmail } & SendResultsEmailPayload)
  | ({
      jobName: typeof JOB_NAMES.sendSessionAbandonedEmail;
    } & SendSessionAbandonedEmailPayload);
