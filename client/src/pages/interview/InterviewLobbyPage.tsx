// src/pages/interview/InterviewLobbyPage.tsx
import { Camera, CameraOff, Maximize, Mic, MicOff } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { PageLoader } from '@/components/layout/PageLoader'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'
import { useJob } from '@/hooks/useJobs'
import { useStartInterview } from '@/hooks/useInterview'

type PermissionStatus = 'checking' | 'granted' | 'denied'

interface CheckItemProps {
  label: string
  status: PermissionStatus | 'active' | 'inactive'
  icon: React.ReactNode
  deniedIcon: React.ReactNode
  message: string
  action?: React.ReactNode
}

function CheckItem({ label, status, icon, deniedIcon, message, action }: CheckItemProps) {
  const isGranted = status === 'granted' || status === 'active'
  const isDenied = status === 'denied'

  return (
    <div className="flex items-start gap-4 rounded-xl border border-white/10 bg-white/3 p-4">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${isGranted
          ? 'bg-emerald-500/15 text-emerald-400'
          : isDenied
            ? 'bg-red-500/15 text-red-400'
            : 'bg-white/5 text-white/40'
          }`}
      >
        {isDenied ? deniedIcon : icon}
      </div>
      <div className="flex-1 text-left">
        <p className="text-sm font-medium text-white">{label}</p>
        <p className="mt-0.5 text-xs text-white/50">{message}</p>
        {action && <div className="mt-2">{action}</div>}
      </div>
      <div className="shrink-0">
        {isGranted && (
          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-400">
            Ready
          </span>
        )}
        {isDenied && (
          <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-xs text-red-400">
            Required
          </span>
        )}
        {status === 'checking' && (
          <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-white/40">
            Checking
          </span>
        )}
      </div>
    </div>
  )
}

export function InterviewLobbyPage() {
  const { jobId } = useParams<{ jobId: string }>()
  const navigate = useNavigate()

  const { data: job, isPending: jobPending } = useJob(jobId ?? '')
  const startInterview = useStartInterview()

  const [micPermission, setMicPermission] = useState<PermissionStatus>('checking')
  const [cameraPermission, setCameraPermission] = useState<PermissionStatus>('checking')
  const [isFullscreen, setIsFullscreen] = useState(false)

  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  // check mic
  useEffect(() => {
    let cancelled = false
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        stream.getTracks().forEach((t) => t.stop())
        if (!cancelled) setMicPermission('granted')
      })
      .catch(() => {
        if (!cancelled) setMicPermission('denied')
      })
    return () => { cancelled = true }
  }, [])

  // check camera + show preview
  useEffect(() => {
    let cancelled = false
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then(async (stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }

        streamRef.current = stream

        if (videoRef.current) {
          videoRef.current.srcObject = stream

          try {
            await videoRef.current.play()
          } catch (err) {
            console.error('Failed to play video', err)
          }
        }

        setCameraPermission('granted')
      })

    return () => {
      cancelled = true
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop())
        streamRef.current = null
      }
    }
  }, [])

  // track fullscreen state
  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const requestFullscreen = async () => {
    try {
      await document.documentElement.requestFullscreen()
    } catch {
      console.warn('Fullscreen not available')
    }
  }

  const canStart =
    micPermission === 'granted' &&
    cameraPermission === 'granted' &&
    isFullscreen &&
    !startInterview.isPending

  const handleStart = async () => {
    if (!jobId || !canStart) return

    // stop camera preview stream before interview starts
    // (useProctoringMonitor will create its own stream)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }

    const res = await startInterview.mutateAsync(jobId)
    const { sessionId } = res.data.data
    navigate(ROUTES.INTERVIEW.replace(':sessionId', sessionId))
  }

  if (jobPending) return <PageLoader />
  if (!job) return <p className="text-sm text-red-400">Job not found.</p>

  return (
    <div className="mx-auto flex min-h-[70svh] max-w-xl flex-col items-center justify-center gap-6 px-4 py-8">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-white">{job.title}</h1>
        <p className="mt-1 text-sm text-white/50">{job.role}</p>
        <p className="mt-2 text-sm text-white/60">
          {job.interviewDurationMinutes ?? 30} min ·{' '}
          {job.maxQuestions ?? 'several'} questions · {job.difficulty}
        </p>
      </div>

      {/* camera preview */}
      <video
        ref={videoRef}
        className={cameraPermission !== "granted" ? "hidden" : "h-32 w-44 rounded-xl border border-white/10 object-cover"}
        muted
        playsInline
      />

      <div className="flex w-full flex-col gap-3">
        <CheckItem
          label="Microphone"
          status={micPermission}
          icon={<Mic className="h-5 w-5" />}
          deniedIcon={<MicOff className="h-5 w-5" />}
          message={
            micPermission === 'checking'
              ? 'Checking microphone access...'
              : micPermission === 'granted'
                ? 'Microphone is ready'
                : 'Allow microphone access in your browser settings'
          }
        />

        <CheckItem
          label="Camera"
          status={cameraPermission}
          icon={<Camera className="h-5 w-5" />}
          deniedIcon={<CameraOff className="h-5 w-5" />}
          message={
            cameraPermission === 'checking'
              ? 'Checking camera access...'
              : cameraPermission === 'granted'
                ? 'Camera is ready'
                : 'Allow camera access in your browser settings'
          }
        />

        <CheckItem
          label="Fullscreen"
          status={isFullscreen ? 'active' : 'inactive'}
          icon={<Maximize className="h-5 w-5" />}
          deniedIcon={<Maximize className="h-5 w-5" />}
          message={
            isFullscreen
              ? 'Fullscreen is active'
              : 'Fullscreen is required for the interview'
          }
          action={
            !isFullscreen ? (
              <Button size="sm" variant="secondary" onClick={requestFullscreen}>
                Enter fullscreen
              </Button>
            ) : undefined
          }
        />
      </div>

      {!canStart && (
        <p className="text-center text-xs text-white/40">
          All checks must pass before you can start the interview
        </p>
      )}

      <Button
        onClick={handleStart}
        disabled={!canStart}
        className="w-full"
      >
        {startInterview.isPending ? 'Starting...' : 'Start Interview'}
      </Button>
    </div>
  )
}