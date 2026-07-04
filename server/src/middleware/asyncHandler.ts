import { Request, Response, NextFunction, RequestHandler } from "express";

// wraps an async controller so errors forward to Express error middleware
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
