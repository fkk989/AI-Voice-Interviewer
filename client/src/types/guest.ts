import type { InterviewSessionWithJob } from "./interview";
import type { Evaluation } from "./interview";

export interface GuestSession {
  _id: string;
  name: string;
  email: string;
  isEmailVerified: boolean;
  resultsToken: string;
  convertedToUserId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GuestSessionWithEvaluation extends InterviewSessionWithJob {
  evaluation?: Evaluation;
}

export interface GuestResults {
  guest: { name: string; email: string };
  sessions: GuestSessionWithEvaluation[];
}
