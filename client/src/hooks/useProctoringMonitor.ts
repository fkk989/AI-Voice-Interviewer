import * as faceapi from "face-api.js";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  ProctoringState,
  ProctoringViolationType,
  ProctoringViolation,
} from "@/types/proctoring";

export interface UseProctoringMonitorOptions {
  enabled: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onViolation?: (violation: ProctoringViolation) => void;
}

const MODEL_URL = "/models";
const FACE_DETECTION_INTERVAL_MS = 1000;
const NO_FACE_THRESHOLD_MS = 3000;

export function useProctoringMonitor({
  enabled,
  videoRef,
  onViolation,
}: UseProctoringMonitorOptions) {
  const [state, setState] = useState<ProctoringState>({
    violations: [],
    isFullscreen: !!document.fullscreenElement,
    faceDetected: false,
    multipleFaces: false,
    totalViolationCount: 0,
  });

  const violationCountsRef = useRef<Record<ProctoringViolationType, number>>({
    tab_switch: 0,
    window_blur: 0,
    fullscreen_exit: 0,
    copy_paste: 0,
    no_face: 0,
    multiple_faces: 0,
    looking_away: 0,
  });

  const modelsLoadedRef = useRef(false);
  const faceDetectionIntervalRef = useRef<number | null>(null);
  const faceDetectionRunningRef = useRef(false);
  const lastFaceSeenAtRef = useRef(0);
  const noFaceViolationActiveRef = useRef(false);

  const streamRef = useRef<MediaStream | null>(null);
  const onViolationRef = useRef(onViolation);

  useEffect(() => {
    onViolationRef.current = onViolation;
  });

  const recordViolation = useCallback((type: ProctoringViolationType) => {
    violationCountsRef.current[type]++;

    const count = violationCountsRef.current[type];

    const violation: ProctoringViolation = {
      type,
      timestamp: Date.now(),
      count,
    };

    setState((prev) => ({
      ...prev,
      violations: [...prev.violations, violation],
      totalViolationCount: prev.totalViolationCount + 1,
    }));

    onViolationRef.current?.(violation);
  }, []);

  const loadModels = useCallback(async () => {
    if (modelsLoadedRef.current) return;

    await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);

    modelsLoadedRef.current = true;
  }, []);

  const startFaceDetection = useCallback(async () => {
    try {
      await loadModels();

      lastFaceSeenAtRef.current = Date.now();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      lastFaceSeenAtRef.current = Date.now();

      faceDetectionIntervalRef.current = window.setInterval(async () => {
        if (
          !videoRef.current ||
          !modelsLoadedRef.current ||
          faceDetectionRunningRef.current
        ) {
          return;
        }

        faceDetectionRunningRef.current = true;

        try {
          const detections = await faceapi.detectAllFaces(
            videoRef.current,
            new faceapi.TinyFaceDetectorOptions({
              scoreThreshold: 0.5,
            }),
          );

          const faceCount = detections.length;

          setState((prev) => ({
            ...prev,
            faceDetected: faceCount > 0,
            multipleFaces: faceCount > 1,
          }));

          // Face detected
          if (faceCount > 0) {
            lastFaceSeenAtRef.current = Date.now();
            noFaceViolationActiveRef.current = false;

            if (faceCount > 1) {
              recordViolation("multiple_faces");
            }

            return;
          }

          // No face detected
          const missingForMs = Date.now() - lastFaceSeenAtRef.current;

          if (
            missingForMs >= NO_FACE_THRESHOLD_MS &&
            !noFaceViolationActiveRef.current
          ) {
            noFaceViolationActiveRef.current = true;
            recordViolation("no_face");
          }
        } catch (err) {
          console.warn("Face detection error:", err);
        } finally {
          faceDetectionRunningRef.current = false;
        }
      }, FACE_DETECTION_INTERVAL_MS);
    } catch (err) {
      console.warn("Face detection unavailable:", err);
    }
  }, [loadModels, videoRef, recordViolation]);

  const stopFaceDetection = useCallback(() => {
    if (faceDetectionIntervalRef.current) {
      window.clearInterval(faceDetectionIntervalRef.current);
      faceDetectionIntervalRef.current = null;
    }

    faceDetectionRunningRef.current = false;
    noFaceViolationActiveRef.current = false;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const requestFullscreen = useCallback(async () => {
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      console.warn("Fullscreen not available");
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        recordViolation("tab_switch");
      }
    };

    const handleWindowBlur = () => {
      recordViolation("window_blur");
    };

    const handleFullscreenChange = () => {
      const isFullscreen = !!document.fullscreenElement;

      setState((prev) => ({
        ...prev,
        isFullscreen,
      }));

      if (!isFullscreen) {
        recordViolation("fullscreen_exit");
      }
    };

    const handleCopy = () => {
      recordViolation("copy_paste");
    };

    const handlePaste = () => {
      recordViolation("copy_paste");
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("copy", handleCopy);
    document.addEventListener("paste", handlePaste);

    void requestFullscreen();
    void startFaceDetection();

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("paste", handlePaste);

      stopFaceDetection();
    };
  }, [
    enabled,
    requestFullscreen,
    startFaceDetection,
    stopFaceDetection,
    recordViolation,
  ]);

  return {
    ...state,
    requestFullscreen,
  };
}
