import { ClientContext } from "@websocket/types";
import { sendMessage } from "@websocket/wsServer";
import { ServerMessageType } from "@websocket/types";

export async function streamResponse(
  context: ClientContext,
  stream: AsyncIterable<string>,
  type: ServerMessageType,
): Promise<string> {
  const controller = new AbortController();
  context.session!.streamController = controller;

  let fullText = "";

  for await (const chunk of stream) {
    if (controller.signal.aborted) break;
    fullText += chunk;
    sendMessage(context.socket, { type, payload: { text: chunk } });
  }

  if (!controller.signal.aborted) {
    sendMessage(context.socket, {
      type: "interview.question_end",
      payload: {},
    });
  }

  context.session!.streamController = null;
  return fullText;
}
