import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Controls } from '@/components/interview/Controls'
import { SessionHeader } from '@/components/interview/SessionHeader'
import { Transcript } from '@/components/interview/Transcript'
import { VoiceOrb } from '@/components/interview/VoiceOrb'
import { PageLoader } from '@/components/layout/PageLoader'
import { useInterviewSocket } from '@/hooks/useInterviewSocket'
import { useInterviewSession } from '@/hooks/useInterview'
import { useMicLevel } from '@/hooks/useMicLevel'
import { useSessionCountdown } from '@/hooks/useSessionCountdown'
import { useSpeechToText } from '@/hooks/useSpeechToText'
import { useTextToSpeech } from '@/hooks/useTextToSpeech'
import type { ProctoringViolation } from '@/types/proctoring'
import { useProctoringMonitor } from '@/hooks/useProctoringMonitor'
import { ProctoringOverlay } from '@/components/interview/ProctoringOverlay'
import { proctoringApi } from '@/api/proctoring'

export function InterviewPage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const navigate = useNavigate()
  const [isCompleted, setIsCompleted] = useState(false)

  const { data: session, isPending: sessionPending } = useInterviewSession(sessionId ?? '')

  const handleCompleted = useCallback(() => setIsCompleted(true), [])

  // ── TTS must be declared BEFORE useInterviewSocket ──────────────────────
  const tts = useTextToSpeech()

  const handleAiTextFinalized = useCallback(
    (text: string) => tts.speak(text),
    [tts],
  )

  const { status, transcript, isAiSpeaking, submitAnswer, interrupt } = useInterviewSocket({
    sessionId: sessionId ?? '',
    onCompleted: handleCompleted,
    onAiTextFinalized: handleAiTextFinalized,
  })

  const stt = useSpeechToText({
    enabled: !isAiSpeaking && !isCompleted && !tts.speaking,
    onFinalTranscript: (text) => submitAnswer(text),
  })

  const sttStartRef = useRef<() => void>(() => { })

  // keep ref in sync with latest stt.start
  useEffect(() => {
    sttStartRef.current = stt.start
  })

  // when TTS finishes speaking → start listening
  useEffect(() => {
    if (!tts.speaking && !isAiSpeaking && !isCompleted) {
      sttStartRef.current()
    }
  }, [tts.speaking, isAiSpeaking, isCompleted])


  const micLevel = useMicLevel({ active: stt.listening })

  const remainingSec = useSessionCountdown({
    durationMinutes: session?.jobId.interviewDurationMinutes ?? 30,
    onExpire: () => {
      stt.stop()
      tts.cancel()
      interrupt()
    },
  })

  const handleToggleMic = () => {
    if (stt.listening) {
      stt.submitNow()
    } else {
      stt.start()
    }
  }

  const handleEndCall = () => {
    interrupt()
    stt.stop()
    tts.cancel()
    navigate(-1)
  }

  //show warning when user refresh page
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };

    window.addEventListener("beforeunload", handler);

    return () => {
      window.removeEventListener("beforeunload", handler);
    };
  }, []);

  // Proctoring
  // inside InterviewPage component, after existing hooks:
  const videoRef = useRef<HTMLVideoElement>(null)

  const handleViolation = useCallback(
    (violation: ProctoringViolation) => {
      if (!sessionId) return
      void proctoringApi.recordEvent(sessionId, violation)
    },
    [sessionId],
  )

  const proctoring = useProctoringMonitor({
    enabled: status === 'open' && !isCompleted,
    videoRef,
    onViolation: handleViolation,
  })

  if (sessionPending) return <PageLoader />

  if (!stt.browserSupportsSpeechRecognition) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <h1 className="text-xl font-semibold text-white">Browser not supported</h1>
        <p className="mt-2 text-sm text-white/60">
          Please use the latest Chrome, Edge, or Safari.
        </p>
      </div>
    )
  }

  if (isCompleted) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <h1 className="text-xl font-semibold text-white">Interview complete</h1>
        <p className="mt-2 text-sm text-white/60">
          Thanks for completing the interview. Your results are being processed.
        </p>
      </div>
    )
  }

  return (
    <div className="flex min-h-svh flex-col">
      <SessionHeader aiName="Sam" remainingSec={remainingSec} />

      <div className="mx-auto flex w-full max-w-3xl items-start justify-between px-5 pt-4">
        <div className="flex-1" /> {/* spacer */}
        <ProctoringOverlay
          isFullscreen={proctoring.isFullscreen}
          faceDetected={proctoring.faceDetected}
          multipleFaces={proctoring.multipleFaces}
          lastViolation={proctoring.violations[proctoring.violations.length - 1]}
          onRequestFullscreen={proctoring.requestFullscreen}
          videoRef={videoRef}
        />
      </div>

      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-5 py-6">
        <div className="flex flex-1 items-center justify-center">
          <VoiceOrb listening={stt.listening || isAiSpeaking} level={micLevel} />
        </div>

        <div className="h-64">
          <Transcript entries={transcript} />
        </div>
      </div>

      <footer className="border-t border-white/10 bg-white/3 px-5 py-5 backdrop-blur">
        <Controls
          listening={stt.listening}
          onToggleMic={handleToggleMic}
          onEndCall={handleEndCall}
          disabled={status !== 'open'}
        />
      </footer>
    </div>
  )
}