import { Router } from "express";
import { jobController } from "@app/controllers/job.controller";
import { authenticateToken } from "@middleware/auth";
import { checkPermission } from "@middleware/checkPermission";
import { asyncHandler } from "@middleware/asyncHandler";
import { validate } from "@middleware/validate";
import {
  createJobSchema,
  updateJobSchema,
  jobQuerySchema,
} from "@app/schemas/job.schema";

export const jobRouter = Router();

// ── Public ────────────────────────────────────────────────────────────────────
jobRouter.get(
  "/",
  validate(jobQuerySchema, "query"),
  asyncHandler((req, res) => jobController.getJobs(req, res)),
);

jobRouter.get(
  "/:id",
  asyncHandler((req, res) => jobController.getJobById(req, res)),
);

// ── Protected ─────────────────────────────────────────────────────────────────
jobRouter.post(
  "/",
  authenticateToken,
  checkPermission("job", "create"),
  validate(createJobSchema),
  asyncHandler((req, res) => jobController.createJob(req, res)),
);

jobRouter.patch(
  "/:id",
  authenticateToken,
  checkPermission("job", "update"),
  validate(updateJobSchema),
  asyncHandler((req, res) => jobController.updateJob(req, res)),
);

jobRouter.delete(
  "/:id",
  authenticateToken,
  checkPermission("job", "delete"),
  asyncHandler((req, res) => jobController.deleteJob(req, res)),
);

jobRouter.patch(
  "/:id/toggle-active",
  authenticateToken,
  checkPermission("job", "update"),
  asyncHandler((req, res) => jobController.toggleJobActive(req, res)),
);
