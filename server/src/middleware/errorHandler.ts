import { Request, Response, NextFunction } from "express";
import { AppError, ValidationError } from "@shared/errors";

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
) {
  // validation error — return field-level detail
  if (err instanceof ValidationError) {
    res.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Validation failed",
      errors: err.errors,
    });
    return;
  }

  // known operational error
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
      ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
    });
    return;
  }

  // unknown error
  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    code: "INTERNAL_ERROR",
    message: "Something went wrong",
    ...(process.env.NODE_ENV === "development" && {
      stack: err instanceof Error ? err.stack : String(err),
    }),
  });
}
