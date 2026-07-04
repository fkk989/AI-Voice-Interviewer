import { useCallback, useEffect, useRef } from "react";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";

interface UseSpeechToTextOptions {
  onFinalTranscript: (text: string) => void;
  silenceTimeoutMs?: number;
  enabled: boolean;
}

export function useSpeechToText({
  onFinalTranscript,
  silenceTimeoutMs = 2000,
  enabled,
}: UseSpeechToTextOptions) {
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  const silenceTimer = useRef<number | null>(null);
  const lastTranscriptRef = useRef("");

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimer.current) {
      window.clearTimeout(silenceTimer.current);
      silenceTimer.current = null;
    }
  }, []);

  const start = useCallback(async () => {
    resetTranscript();
    await SpeechRecognition.startListening({
      continuous: true,
      language: "en-US",
    });
  }, [resetTranscript]);

  const stop = useCallback(() => {
    SpeechRecognition.stopListening();
    clearSilenceTimer();
  }, [clearSilenceTimer]);

  const submitNow = useCallback(() => {
    clearSilenceTimer();
    const text = transcript.trim();
    if (text) {
      onFinalTranscript(text);
      resetTranscript();
    }
    SpeechRecognition.stopListening();
  }, [transcript, onFinalTranscript, resetTranscript, clearSilenceTimer]);

  // restart silence timer whenever transcript changes
  useEffect(() => {
    if (!enabled || !listening) return;
    if (transcript === lastTranscriptRef.current) return;
    lastTranscriptRef.current = transcript;

    clearSilenceTimer();
    if (transcript.trim()) {
      silenceTimer.current = window.setTimeout(() => {
        submitNow();
      }, silenceTimeoutMs);
    }
  }, [
    transcript,
    listening,
    enabled,
    silenceTimeoutMs,
    clearSilenceTimer,
    submitNow,
  ]);

  useEffect(() => clearSilenceTimer, [clearSilenceTimer]);

  return {
    transcript,
    listening,
    browserSupportsSpeechRecognition,
    start,
    stop,
    submitNow,
  };
}
