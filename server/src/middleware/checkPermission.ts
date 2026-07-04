import { Request, Response, NextFunction } from "express";
import { can, Resource } from "@shared/permissions";
import { ForbiddenError } from "@shared/errors";
import { Action } from "@shared/constants";

export function checkPermission(resource: Resource, action: Action) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const { role } = req.user!; // authenticateToken always runs before this

    if (!can(role, resource, action)) {
      throw new ForbiddenError(
        `Role '${role}' cannot perform '${action}' on '${resource}'`,
        "INSUFFICIENT_PERMISSIONS",
      );
    }

    next();
  };
}
