import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import { RedisReply, RedisStore } from "rate-limit-redis";
import { valkey } from "@clients/valkey";

function createLimiter(windowMinutes: number, max: number, message: string) {
  return rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    max,
    message: { success: false, code: "RATE_LIMITED", message },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) =>
      ipKeyGenerator(
        req.user?.userId ?? req?.user?.email ?? req.ip ?? "unknown",
      ),

    store: new RedisStore({
      sendCommand: (...args: string[]) =>
        valkey.call(...(args as [string, ...string[]])) as Promise<RedisReply>,
    }),
  });
}

const isDev = process.env.NODE_ENV === "development";

export const authLimiter = createLimiter(
  15,
  isDev ? 100 : 20,
  "Too many attempts, please try again after 15 minutes",
);

export const apiLimiter = createLimiter(
  15,
  isDev ? 1000 : 500,
  "Too many requests, please try again after 15 minutes",
);

export const emailLimiter = createLimiter(
  60,
  isDev ? 100 : 10,
  "Too many email requests, please try again after an hour",
);

export const interviewLimiter = createLimiter(
  60,
  isDev ? 100 : 20,
  "Too many interview attempts, please try again after an hour",
);
