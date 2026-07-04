import { Router } from "express";
import { GuestController } from "@app/controllers/guest.controller";
import { authenticateToken } from "@middleware/auth";
import { asyncHandler } from "@middleware/asyncHandler";
import { validate } from "@middleware/validate";
import { emailLimiter, authLimiter } from "@middleware/rateLimiter";
import {
  guestStartSchema,
  guestVerifySchema,
  guestConvertSchema,
} from "@app/schemas/guest.schema";

export const guestRouter = Router();
const guestController = new GuestController();

// ── Public ────────────────────────────────────────────────────────────────────
guestRouter.post(
  "/start",
  emailLimiter,
  validate(guestStartSchema),
  asyncHandler((req, res) => guestController.startGuestSession(req, res)),
);

guestRouter.get(
  "/verify/:token",
  authLimiter,
  validate(guestVerifySchema, "params"),
  asyncHandler((req, res) => guestController.verifyMagicLink(req, res)),
);

guestRouter.get(
  "/results/:token",
  asyncHandler((req, res) => guestController.getGuestResults(req, res)),
);

// ── Authenticated guest only ──────────────────────────────────────────────────
guestRouter.post(
  "/convert",
  authLimiter,
  authenticateToken,
  validate(guestConvertSchema),
  asyncHandler((req, res) => guestController.convertToUser(req, res)),
);
