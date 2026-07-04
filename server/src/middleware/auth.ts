import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { Role } from "@shared/constants";
import { ForbiddenError, UnauthorizedError } from "@shared/errors";
import { UserModel } from "@models/user.model";

export interface AuthPayload {
  userId: string;
  role: Role;
  email: string;
}

export async function authenticateToken(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : null;

  if (!token) {
    throw new UnauthorizedError("No token provided", "NO_TOKEN");
  }

  let payload: AuthPayload;
  try {
    payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET!) as AuthPayload;
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw new UnauthorizedError("Access token expired", "TOKEN_EXPIRED");
    }
    throw new UnauthorizedError("Invalid token", "TOKEN_INVALID");
  }

  // guests are verified via magic link — no DB ban check needed
  if (payload.role === Role.GUEST) {
    req.user = payload;
    return next();
  }

  // registered users — check ban status
  const user = await UserModel.findById(payload.userId).select("isBanned");
  if (!user) {
    throw new UnauthorizedError("User does not exist", "USER_NOT_FOUND");
  }

  if (user.isBanned) {
    throw new ForbiddenError(
      "Your account has been banned, contact support for details",
      "ACCOUNT_BANNED",
    );
  }

  req.user = payload;
  next();
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    next();
  };
}
