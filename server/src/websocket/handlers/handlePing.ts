import { ClientContext, SocketMessage } from "@websocket/types";
import { sendMessage }                  from "@websocket/wsServer";

export async function handlePing(
  context: ClientContext,
  message: SocketMessage,
): Promise<void> {
  sendMessage(context.socket, {
    type:      "interview.pong",
    requestId: message.requestId,
    payload:   { timestamp: Date.now() },
  });
}