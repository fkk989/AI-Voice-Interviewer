import { AuthPayload, GuestPayload } from "@middleware/auth";
import { ParamsFlatDictionary } from "express-serve-static-core";

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
      params: ParamsFlatDictionary;
    }
  }
}

export {};
