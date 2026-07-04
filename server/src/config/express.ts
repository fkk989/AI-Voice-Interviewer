import express, { Express } from "express";
import { notFound } from "@middleware/notFound";
import { errorHandler } from "@middleware/errorHandler";
import cookieParser from "cookie-parser";
import cors from "cors";
import {
  authRouter,
  jobRouter,
  userRouter,
  platformAdminRouter,
  companyRouter,
  guestRouter,
  interviewRouter,
  proctoringRouter,
} from "@app/routes";
import { createBullBoardRouter } from "./bull-board";
import basicAuth from "express-basic-auth";

export function configureExpress(app: Express): void {
  // ---------------------------------------------------------------------------
  // Global middleware
  // ---------------------------------------------------------------------------
  app.use(
    cors({
      origin: process.env.CLIENT_URL || "http://localhost:3000",
      credentials: true,
    }),
  );
  app.use(express.json());
  app.use(cookieParser());

  // Health check
  app.get("/health", (_, res) => {
    res.status(200).json({
      success: true,
      message: "Server running fine",
    });
  });

  app.use(
    "/admin/queues",
    basicAuth({
      users: {
        admin: process.env.BULL_BOARD_PASSWORD!,
      },
      challenge: true,
    }),
    createBullBoardRouter(),
  );
  // ---------------------------------------------------------------------------
  // API routes
  // ---------------------------------------------------------------------------
  app.use("/api/auth", authRouter);
  app.use("/api/user", userRouter);
  app.use("/api/job", jobRouter);
  app.use("/api/admin", platformAdminRouter);
  app.use("/api/company", companyRouter);
  app.use("/api/guest", guestRouter);
  app.use("/api/interview", interviewRouter);
  app.use("/api/proctoring", proctoringRouter);
  // ---------------------------------------------------------------------------
  // Error handling (must be registered last)
  // ---------------------------------------------------------------------------
  app.use(notFound);
  app.use(errorHandler);
}
