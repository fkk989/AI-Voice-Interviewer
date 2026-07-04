export type InterviewSessionStatus =
  | "PENDING"
  | "ONGOING"
  | "COMPLETED"
  | "RESULTS_REQUESTED"
  | "EVALUATED"
  | "ABANDONED"
  | "CANCELLED";

export interface InterviewJob {
  _id: string;
  title: string;
  role: string;
  companyId: string;
}

export interface InterviewSession {
  _id: string;
  candidateId?: string;
  guestId?: string;
  jobId: InterviewJob;
  status: InterviewSessionStatus;
  difficulty: string;
  maxQuestions: number;
  questionCount: number;
  conversationSummary?: string;
  topicsCovered?: string[];
  remainingTopics?: string[];
  abandonReason?: "candidate_disconnect" | "server_crash";
  startedAt?: string;
  endedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InterviewSessionWithJob extends Omit<
  InterviewSession,
  "jobId"
> {
  jobId: {
    _id: string;
    title: string;
    role: string;
    companyId: string;
  };
}

export interface CandidateInterviewsResponse {
  interviews: InterviewSession[];
}

export interface Evaluation {
  _id: string;
  sessionId: string;
  candidateId?: string;
  guestId?: string;
  overallScore: number;
  technicalScore: number;
  communicationScore: number;
  problemSolvingScore: number;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  hiringRecommendation: string;
  summary: string;
  createdAt: string;
  updatedAt: string;
}

// WS message types
export interface WSTextPayload {
  text: string;
  questionId: string;
}

export interface WSQuestionEndPayload {
  questionCount?: number;
  skipped?: boolean;
  questionId?: string;
}

export interface WSCompletedPayload {
  message: string;
  questionCount: number;
}

export interface WSErrorPayload {
  error: string;
}

export type WSServerMessage =
  | { type: "interview.question_sentence"; payload: WSTextPayload }
  | { type: "interview.question_shortened"; payload: WSTextPayload }
  | { type: "interview.clarification"; payload: WSTextPayload }
  | { type: "interview.question_end"; payload: WSQuestionEndPayload }
  | { type: "interview.completed"; payload: WSCompletedPayload }
  | { type: "interview.error"; payload: WSErrorPayload }
  | { type: "interview.pong"; payload: { timestamp: number } };

export type WSClientMessage =
  | { type: "interview.answer"; payload: { text: string } }
  | { type: "interview.interrupt"; payload: Record<string, never> }
  | { type: "interview.ping"; payload: Record<string, never> };

export interface TranscriptEntry {
  id: string;
  role: "AI" | "CANDIDATE";
  text: string;
  isStreaming?: boolean;
  timestamp: number;
}

export interface InterviewSessionDetail extends InterviewSession {
  jobId: InterviewJob & { interviewDurationMinutes?: number };
}
