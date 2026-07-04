import { Camera, Maximize } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProctoringWarning } from './ProctoringWarning'
import type { ProctoringViolation } from '@/types/proctoring'
import type { UseProctoringMonitorOptions } from '@/hooks/useProctoringMonitor'

interface ProctoringOverlayProps {
    isFullscreen: boolean
    faceDetected: boolean
    multipleFaces: boolean
    lastViolation?: ProctoringViolation
    onRequestFullscreen: () => void
    videoRef: UseProctoringMonitorOptions["videoRef"]
}

export function ProctoringOverlay({
    isFullscreen,
    faceDetected,
    multipleFaces,
    lastViolation,
    onRequestFullscreen,
    videoRef,
}: ProctoringOverlayProps) {
    return (
        <div className="flex flex-col gap-2">
            {/* hidden video element for face detection */}
            <video
                ref={videoRef}
                className="h-24 w-32 rounded-lg border border-white/10 object-cover"
                muted
                playsInline
                aria-label="Webcam feed for proctoring"
            />

            <div className="flex flex-col gap-1.5">
                {!isFullscreen && (
                    <div className="flex items-center gap-2">
                        <ProctoringWarning type="fullscreen_exit" />
                        <Button size="sm" variant="secondary" onClick={onRequestFullscreen}>
                            <Maximize className="mr-1.5 h-3.5 w-3.5" /> Fullscreen
                        </Button>
                    </div>
                )}
                {!faceDetected && <ProctoringWarning type="no_face" />}
                {multipleFaces && <ProctoringWarning type="multiple_faces" />}
                {lastViolation &&
                    lastViolation.type !== 'no_face' &&
                    lastViolation.type !== 'multiple_faces' &&
                    lastViolation.type !== 'fullscreen_exit' && (
                        <ProctoringWarning type={lastViolation.type} />
                    )}
            </div>

            <div className="flex items-center gap-1.5 text-xs text-white/40">
                <Camera className="h-3 w-3" />
                Proctoring active
            </div>
        </div>
    )
}