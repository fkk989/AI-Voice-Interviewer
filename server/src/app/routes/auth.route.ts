import { asyncHandler } from "@middleware/asyncHandler";
import { validate } from "@middleware/validate";
import {
  resendVerificationSchema,
  verifyEmailSchema,
  signinSchema,
  inviteTokenParamsSchema,
  acceptInviteSchema,
  candidateSignupSchema,
  companySignupSchema,
  forgotPasswordRequestSchema,
} from "@app/schemas/auth.schema";
import { authController } from "@app/controllers/auth.controller";
import { Router } from "express";
import { authLimiter } from "@middleware/rateLimiter";

export const authRouter = Router();

authRouter.post(
  "/signup/candidate",
  authLimiter,
  validate(candidateSignupSchema),
  asyncHandler((req, res) => authController.signupCandidate(req, res)),
);

authRouter.post(
  "/signup/company",
  authLimiter,
  validate(companySignupSchema),
  asyncHandler((req, res) => authController.signupCompany(req, res)),
);

authRouter.get(
  "/verify-email",
  validate(verifyEmailSchema, "query"),
  asyncHandler((req, res) => authController.verifyEmail(req, res)),
);

authRouter.post(
  "/resend-verification",
  validate(resendVerificationSchema),
  asyncHandler((req, res) => authController.resendVerification(req, res)),
);

authRouter.post(
  "/signin",
  validate(signinSchema),
  asyncHandler((req, res) => authController.signin(req, res)),
);

authRouter.post(
  "/refresh",
  asyncHandler((req, res) => authController.refresh(req, res)),
);
authRouter.post(
  "/signout",
  asyncHandler((req, res) => authController.signout(req, res)),
);

authRouter.get(
  "/invite/verify/:token",
  validate(inviteTokenParamsSchema, "params"),
  asyncHandler((req, res) => authController.verifyInviteToken(req, res)),
);

authRouter.post(
  "/invite/accept",
  validate(acceptInviteSchema),
  asyncHandler((req, res) => authController.acceptInvite(req, res)),
);

authRouter.post(
  "/forgot-password/request-otp",
  validate(forgotPasswordRequestSchema),
  asyncHandler((req, res) => authController.requestForgotPasswordOtp(req, res)),
);
