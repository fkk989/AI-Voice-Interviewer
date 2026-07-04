import { Request } from "express";

export function getParams(req: Request): Record<string, string> {
  return req.params as Record<string, string>;
}
