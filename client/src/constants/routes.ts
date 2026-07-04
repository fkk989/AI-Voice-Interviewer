// src/constants/routes.ts
export const ROUTES = {
  // Auth
  HOME: "/",
  LOGIN: "/login",
  SIGNUP_CANDIDATE: "/signup/candidate",
  SIGNUP_COMPANY: "/signup/company",
  VERIFY_EMAIL: "/verify-email",
  CHANGE_PASSWORD: "/profile/password",
  INVITE_ACCEPT: "/invite/accept",

  // dashboard
  DASHBOARD: "/dashboard",

  //user
  PROFILE: "/profile",
  ADMIN: "/admin",
  ADMIN_USERS: "/admin/users",
  ADMIN_COMPANIES: "/admin/companies",

  // Jobs
  JOBS: "/jobs",
  JOB: "/jobs/:id",
  JOB_CREATE: "/jobs/create",
  JOB_EDIT: "/jobs/:id/edit",
  JOBS_MANAGE: "/jobs/manage",

  // Interview
  INTERVIEW: "/interview/:sessionId",
  INTERVIEW_START: "/interview/start/:jobId",
  INTERVIEW_HISTORY: "/interview/history/:cid",
  INTERVIEW_RESULTS: "/interviews/:sessionId/results",
  interviewResults: (sessionId: string) =>
    ROUTES.INTERVIEW_RESULTS.replace(":sessionId", sessionId),
  // Guest
  GUEST_START: "/guest",
  GUEST_VERIFY: "/guest/verify/:token",
  GUEST_RESULTS: "/guest/results/:token",
  GUEST_CONVERT: "/guest/convert",

  //company
  COMPANY: "/company",
  COMPANY_CREATE: "/company/create",
  COMPANY_DETAIL: "/company/:id",
  COMPANY_SETTINGS: "/company/:id/settings",
  COMPANY_RECRUITERS: "/company/:id/recruiters",
  COMPANY_CANDIDATES: "/company/:id/candidates",

  NOT_FOUND: "*",
} as const;
