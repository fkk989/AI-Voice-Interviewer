import { Server as HttpServer } from "http";
import { createWebSocketServer } from "@websocket/wsServer";
import { handleConnect } from "@websocket/handlers/handleConnect";
import { handleDisconnect } from "@websocket/handlers/handleDisconnect";
import { onClientMessage } from "@websocket/handlers/index";

export function configureWebSocket(server: HttpServer): void {
  createWebSocketServer({
    server,
    dependencies: {
      onClientConnect: async (context, sessionId) => {
        await handleConnect(context, sessionId);
      },
      onClientMessage: onClientMessage,
      onClientDisconnect: handleDisconnect,
    },
  });
}
