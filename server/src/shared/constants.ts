export const INTERVIEW_PHASES = [
  "INTRODUCTION",
  "TECHNICAL",
  "BEHAVIORAL",
  "SYSTEM_DESIGN",
  "CODING",
  "COMPLETED",
] as const;

export const INTERVIEW_STATUSES = [
  "PENDING",
  "ONGOING",
  "COMPLETED",
  "RESULTS_REQUESTED",
  "EVALUATED",
  "ABANDONED",
  "CANCELLED",
  "PAUSED",
] as const;

export const AbandonReason = {
  CANDIDATE_DISCONNECT: "candidate_disconnect",
  SERVER_CRASH: "server_crash", // ← set during recovery
  TIMEOUT: "timeout",
} as const;

export type InterviewStatus = (typeof INTERVIEW_STATUSES)[number];

export const INTERVIEW_COOLDOWN_DAYS = 30;

export const MESSAGE_ROLES = ["AI", "CANDIDATE", "SYSTEM"] as const;

export type MessageRole = (typeof MESSAGE_ROLES)[number];

export const DIFFICULTY_LEVELS = ["easy", "medium", "hard"] as const;

export const EXPERIENCE_LEVELS = [
  "INTERN",
  "TRAINEE",
  "JUNIOR",
  "MID",
  "SENIOR",
  "STAFF",
  "SENIOR_STAFF",
  "PRINCIPAL",
  "DISTINGUISHED",
  "FELLOW",
  "LEAD",
  "TEAM_LEAD",
  "TECH_LEAD",
  "ENGINEERING_MANAGER",
  "SENIOR_ENGINEERING_MANAGER",
  "DIRECTOR",
  "SENIOR_DIRECTOR",
  "VP_ENGINEERING",
  "CTO",
] as const;

export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];

// roles users can have
export enum Role {
  ADMIN = "admin",
  COMPANY_ADMIN = "company_admin",
  RECRUITER = "recruiter",
  CANDIDATE = "candidate",
  GUEST = "guest",
}
export type Action =
  | "create"
  | "read"
  | "update"
  | "delete"
  | "cancel"
  | "invite";
