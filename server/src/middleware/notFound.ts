import { Request, Response, NextFunction } from "express";
import { NotFoundError } from "@shared/errors";

export function notFound(req: Request, _res: Response, next: NextFunction) {
  next(new NotFoundError(`Route ${req.method} ${req.path} not found`));
}