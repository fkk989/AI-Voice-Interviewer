import { randomUUID } from "crypto";
import { Server as HttpServer } from "http";
import WebSocket, { WebSocketServer } from "ws";
import { ClientContext, SocketMessage, WebSocketDependencies } from "./types";
import { verifyWsToken } from "./wsAuth";

const DEFAULT_MAX_PAYLOAD_BYTES = 1024 * 1024; // 1MB

interface CreateWebSocketServerArgs {
  server: HttpServer;
  dependencies: WebSocketDependencies;
  path?: string;
  maxPayloadBytes?: number;
}

export function createWebSocketServer({
  server,
  dependencies,
  path = "/ws",
  maxPayloadBytes = DEFAULT_MAX_PAYLOAD_BYTES,
}: CreateWebSocketServerArgs): WebSocketServer {
  const wss = new WebSocketServer({
    server,
    path,
    maxPayload: maxPayloadBytes,
  });

  wss.on("connection", async (socket: WebSocket, req) => {
    const context: ClientContext = {
      clientId: randomUUID(),
      connectedAt: new Date(),
      socket,
    };

    // ── Auth + session validation ─────────────────────────────────────────
    const url = new URL(req.url ?? "", `ws://${req.headers.host}`);
    const token = url.searchParams.get("token");
    const sessionId = url.searchParams.get("sessionId");

    if (!token || !sessionId) {
      sendError(socket, "Missing token or sessionId");
      socket.close(1008, "Missing token or sessionId");
      return;
    }

    const user = await verifyWsToken(token);
    if (!user) {
      sendError(socket, "Invalid or expired token");
      socket.close(1008, "Unauthorized");
      return;
    }

    context.user = user;

    // ── Connect handler ───────────────────────────────────────────────────
    try {
      await dependencies.onClientConnect?.(context, sessionId);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Connection failed";
      sendError(socket, message);
      socket.close(1011, message);
      return;
    }

    // ── Message handler ───────────────────────────────────────────────────
    socket.on("message", (rawData) => {
      const parseResult = tryParseMessage(rawData.toString());

      if (!parseResult.ok) {
        sendError(socket, parseResult.error);
        return;
      }

      void Promise.resolve(
        dependencies.onClientMessage(context, parseResult.message),
      ).catch((err: unknown) => {
        const message = err instanceof Error ? err.message : "Unhandled error";
        sendError(socket, message);
      });
    });

    // ── Disconnect handler ────────────────────────────────────────────────
    socket.on("close", (code, reasonBuffer) => {
      const reason = reasonBuffer.toString();
      void dependencies.onClientDisconnect?.(context, { code, reason });
    });

    socket.on("error", (err) => {
      console.error(`[ws] socket error clientId=${context.clientId}:`, err);
    });
  });

  return wss;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

export function sendMessage(socket: WebSocket, message: SocketMessage): void {
  if (socket.readyState !== WebSocket.OPEN) return;
  socket.send(JSON.stringify(message));
}

export function sendError(socket: WebSocket, error: string): void {
  sendMessage(socket, {
    type: "interview.error",
    payload: { error },
  });
}

function tryParseMessage(
  data: string,
): { ok: true; message: SocketMessage } | { ok: false; error: string } {
  try {
    const parsed: unknown = JSON.parse(data);
    if (!isSocketMessage(parsed)) {
      return { ok: false, error: "Message must have a string type field" };
    }
    return { ok: true, message: parsed };
  } catch {
    return { ok: false, error: "Message must be valid JSON" };
  }
}

function isSocketMessage(value: unknown): value is SocketMessage {
  if (typeof value !== "object" || value === null) return false;
  return typeof (value as Record<string, unknown>).type === "string";
}
