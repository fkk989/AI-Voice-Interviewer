// src/hooks/useInterviewSocket.ts
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuthStore } from "@/stores/auth.store";
import { env } from "@/config/env";
import type {
  TranscriptEntry,
  WSClientMessage,
  WSServerMessage,
} from "@/types/interview";
import { toast } from "sonner";

type ConnectionStatus = "idle" | "connecting" | "open" | "closed" | "error";

interface UseInterviewSocketOptions {
  sessionId: string;
  onCompleted?: () => void;
  onAiTextFinalized?: (text: string) => void;
}

export function useInterviewSocket({
  sessionId,
  onCompleted,
  onAiTextFinalized,
}: UseInterviewSocketOptions) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttempts = useRef(0);

  // accumulates full text per questionId for TTS — keyed by questionId
  const streamingTextMapRef = useRef<Map<string, string>>(new Map());
  // tracks current clarification's UUID (backend sends no questionId for clarifications)
  const clarificationIdRef = useRef<string | null>(null);

  const onCompletedRef = useRef(onCompleted);
  const onAiTextFinalizedRef = useRef(onAiTextFinalized);

  useEffect(() => {
    onCompletedRef.current = onCompleted;
    onAiTextFinalizedRef.current = onAiTextFinalized;
  });

  const [status, setStatus] = useState<ConnectionStatus>("idle");
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);

  const appendOrUpdate = useCallback((text: string, entryId: string) => {
    const current = streamingTextMapRef.current.get(entryId) ?? "";
    const updated = current ? `${current} ${text}` : text;
    streamingTextMapRef.current.set(entryId, updated);

    setTranscript((prev) => {
      const existing = prev.find((e) => e.id === entryId);
      if (existing) {
        return prev.map((entry) =>
          entry.id === entryId ? { ...entry, text: updated } : entry,
        );
      }
      return [
        ...prev,
        {
          id: entryId,
          role: "AI" as const,
          text: updated,
          isStreaming: true,
          timestamp: Date.now(),
        },
      ];
    });
  }, []);

  const finalizeEntry = useCallback((entryId: string) => {
    const fullText = streamingTextMapRef.current.get(entryId) ?? "";
    streamingTextMapRef.current.delete(entryId);

    setTranscript((prev) =>
      prev.map((entry) =>
        entry.id === entryId ? { ...entry, isStreaming: false } : entry,
      ),
    );
    if (fullText.trim()) {
      onAiTextFinalizedRef.current?.(fullText);
    }
  }, []);

  const send = useCallback((message: WSClientMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    }
  }, []);

  const submitAnswer = useCallback(
    (text: string) => {
      setTranscript((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "CANDIDATE",
          text,
          timestamp: Date.now(),
        },
      ]);
      send({ type: "interview.answer", payload: { text } });
    },
    [send],
  );

  const interrupt = useCallback(() => {
    send({ type: "interview.interrupt", payload: {} });
  }, [send]);

  useEffect(() => {
    if (!sessionId || !accessToken) return;

    let pingInterval: number | undefined;
    let cancelled = false;

    const connect = () => {
      setStatus("connecting");
      const ws = new WebSocket(
        `${env.wsUrl}?token=${accessToken}&sessionId=${sessionId}`,
      );
      wsRef.current = ws;

      ws.onopen = () => {
        if (cancelled) return;
        setStatus("open");
        reconnectAttempts.current = 0;
        pingInterval = window.setInterval(
          () => send({ type: "interview.ping", payload: {} }),
          25000,
        );
      };

      ws.onmessage = (event) => {
        const message: WSServerMessage = JSON.parse(event.data);

        switch (message.type) {
          case "interview.question_sentence":
          case "interview.question_shortened":
            setIsAiSpeaking(true);
            appendOrUpdate(message.payload.text, message.payload.questionId);
            break;

          case "interview.clarification": {
            setIsAiSpeaking(true);
            if (!clarificationIdRef.current) {
              clarificationIdRef.current = crypto.randomUUID();
            }
            appendOrUpdate(message.payload.text, clarificationIdRef.current);
            break;
          }

          case "interview.question_end": {
            setIsAiSpeaking(false);
            const qId = message.payload.questionId;
            const cId = clarificationIdRef.current;
            const activeId = qId ?? cId;

            // reset clarification id for next clarification
            if (cId) clarificationIdRef.current = null;

            if (activeId) finalizeEntry(activeId);
            break;
          }

          case "interview.completed":
            setIsAiSpeaking(false);
            // finalize any in-progress entry
            if (clarificationIdRef.current) {
              finalizeEntry(clarificationIdRef.current);
              clarificationIdRef.current = null;
            }
            onCompletedRef.current?.();
            break;

          case "interview.error":
            toast.error(message.payload.error, { id: "interview.error" });
            console.error("Interview WS error:", message.payload.error);
            break;

          case "interview.pong":
            break;
        }
      };

      ws.onclose = (event) => {
        console.log("WS closed:", event.code, event.reason);
        if (cancelled) return;
        setStatus("closed");
        window.clearInterval(pingInterval);

        if (reconnectAttempts.current < 3) {
          reconnectAttempts.current += 1;
          setTimeout(connect, 1000 * reconnectAttempts.current);
        }
      };

      ws.onerror = (event) => {
        console.error("WS connection error:", event);
        setStatus("error");
      };
    };

    connect();

    return () => {
      cancelled = true;
      window.clearInterval(pingInterval);
      const ws = wsRef.current;
      if (ws) {
        if (ws.readyState === WebSocket.CONNECTING) {
          ws.addEventListener("open", () => ws.close());
        } else {
          ws.close();
        }
      }
      wsRef.current = null;
    };
  }, [sessionId, accessToken, appendOrUpdate, finalizeEntry, send]);

  return { status, transcript, isAiSpeaking, submitAnswer, interrupt };
}
