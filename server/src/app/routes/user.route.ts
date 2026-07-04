import { Router } from "express";
import { userController } from "@app/controllers/user.controller";
import { authenticateToken } from "@middleware/auth";
import { asyncHandler } from "@middleware/asyncHandler";
import { validate } from "@middleware/validate";
import {
  updateProfileSchema,
  requestPasswordOtpSchema,
  updatePasswordSchema,
} from "@app/schemas/user.schema";

export const userRouter = Router();

userRouter.get(
  "/profile",
  authenticateToken,
  asyncHandler((req, res) => userController.getProfile(req, res)),
);

userRouter.patch(
  "/profile",
  authenticateToken,
  validate(updateProfileSchema),
  asyncHandler((req, res) => userController.updateProfile(req, res)),
);

userRouter.post(
  "/password/request-otp",
  authenticateToken,
  validate(requestPasswordOtpSchema),
  asyncHandler((req, res) => userController.requestPasswordOtp(req, res)),
);

userRouter.patch(
  "/reset-password",
  authenticateToken,
  validate(updatePasswordSchema),
  asyncHandler((req, res) => userController.updatePassword(req, res)),
);
