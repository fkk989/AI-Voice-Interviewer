import { Router } from "express";
import { InterviewController } from "@app/controllers/interview.controller";
import { authenticateToken } from "@middleware/auth";
import { checkPermission } from "@middleware/checkPermission";
import { asyncHandler } from "@middleware/asyncHandler";
import { validate } from "@middleware/validate";
import { interviewLimiter } from "@middleware/rateLimiter";
import { Role } from "@shared/constants";
import {
  startInterviewParamsSchema,
  interviewParamsSchema,
  interviewJobParamsSchema,
  interviewCandidateParamsSchema,
  interviewQuerySchema,
} from "@app/schemas/interview.schema";

export const interviewRouter = Router();
const interviewController = new InterviewController();

// ── Candidate + Guest ─────────────────────────────────────────────────────────
interviewRouter.post(
  "/start/:jobId",
  authenticateToken,
  interviewLimiter,
  checkPermission("interview", "create"),
  validate(startInterviewParamsSchema, "params"),
  asyncHandler((req, res) => interviewController.startInterview(req, res)),
);

interviewRouter.get(
  "/:id",
  authenticateToken,
  checkPermission("interview", "read"),
  validate(interviewParamsSchema, "params"),
  asyncHandler((req, res) => interviewController.getSession(req, res)),
);

interviewRouter.post(
  "/:id/request-results",
  authenticateToken,
  checkPermission("interview", "read"),
  validate(interviewParamsSchema, "params"),
  asyncHandler((req, res) => interviewController.requestResults(req, res)),
);

interviewRouter.get(
  "/:id/results",
  authenticateToken,
  checkPermission("interview", "read"),
  validate(interviewParamsSchema, "params"),
  asyncHandler((req, res) => interviewController.getResults(req, res)),
);

// ── Company Admin + Recruiter ─────────────────────────────────────────────────
interviewRouter.get(
  "/job/:jobId",
  authenticateToken,
  checkPermission("interview", "read"),
  validate(interviewJobParamsSchema, "params"),
  validate(interviewQuerySchema, "query"),
  asyncHandler((req, res) => interviewController.getInterviewsByJob(req, res)),
);

interviewRouter.get(
  "/candidate/:uid",
  authenticateToken,
  checkPermission("interview", "read"),
  validate(interviewCandidateParamsSchema, "params"),
  validate(interviewQuerySchema, "query"),
  asyncHandler((req, res) =>
    interviewController.getInterviewsByCandidate(req, res),
  ),
);

interviewRouter.get(
  "/my",
  authenticateToken,
  checkPermission("interview", "read"),
  validate(interviewQuerySchema, "query"),
  interviewController.getMySessions,
);
