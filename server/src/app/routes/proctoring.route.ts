import { Router } from "express";
import { proctoringController } from "@app/controllers/proctoring.controller";
import { authenticateToken } from "@middleware/auth";
import { asyncHandler } from "@middleware/asyncHandler";
import { validate } from "@middleware/validate";
import { proctoringEventSchema } from "@app/schemas/proctoring.schema";
import { adminParamsSchema } from "@app/schemas/admin.schema";

export const proctoringRouter = Router();

proctoringRouter.use(authenticateToken);

// candidate/guest records a violation
proctoringRouter.post(
  "/:id/event",
  validate(adminParamsSchema, "params"),
  validate(proctoringEventSchema),
  asyncHandler((req, res) => proctoringController.recordEvent(req, res)),
);

// recruiter/admin views session violations
proctoringRouter.get(
  "/:id/events",
  validate(adminParamsSchema, "params"),
  asyncHandler((req, res) => proctoringController.getSessionEvents(req, res)),
);