import { ClientContext, SocketMessage } from "@websocket/types";
import { handleAnswer } from "./handleAnswer";
import { handleInterrupt } from "./handleInterrupt";
import { handlePing } from "./handlePing";
import { sendError } from "@websocket/wsServer";
import { valkey } from "@clients/valkey";
import { CacheKeys } from "@shared/cache-keys";

export async function onClientMessage(
  context: ClientContext,
  message: SocketMessage,
): Promise<void> {
  // session must be loaded before any message can be processed
  if (!context.session) {
    sendError(context.socket, "Session not initialized");
    return;
  }

  // deleting intro question
  valkey.del(CacheKeys.interview.introQuestion(context.session.sessionId));

  switch (message.type) {
    case "interview.answer":
      await handleAnswer(context, message);
      break;

    case "interview.interrupt":
      await handleInterrupt(context, message);
      break;

    case "interview.ping":
      await handlePing(context, message);
      break;

    default:
      sendError(context.socket, `Unknown message type: ${message.type}`);
  }
}
