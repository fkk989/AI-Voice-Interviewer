export const WsErrorCode = {
  INVALID_MESSAGE:    "error.invalid_message",
  UNAUTHORIZED:       "error.unauthorized",
  FORBIDDEN:          "error.forbidden",
  NOT_FOUND:          "error.not_found",
  RATE_LIMITED:       "error.rate_limited",
  INTERNAL:           "error.internal",
} as const;

export type WsErrorCode = typeof WsErrorCode[keyof typeof WsErrorCode];

export class WsError extends Error {
  constructor(
    public readonly wsCode: WsErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "WsError";
  }
}