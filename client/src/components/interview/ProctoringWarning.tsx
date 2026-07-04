import { AlertTriangle } from 'lucide-react'
import type { ProctoringViolationType } from '@/types/proctoring'

const MESSAGES: Record<ProctoringViolationType, string> = {
  tab_switch: 'Tab switching detected',
  window_blur: 'Window switching detected',
  fullscreen_exit: 'Please stay in fullscreen mode',
  copy_paste: 'Copy/paste detected',
  no_face: 'No face detected — please stay in frame',
  multiple_faces: 'Multiple faces detected',
  looking_away: 'Please look at the screen',
}

interface ProctoringWarningProps {
  type: ProctoringViolationType
}

export function ProctoringWarning({ type }: ProctoringWarningProps) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
      <AlertTriangle className="h-4 w-4 shrink-0" />
      {MESSAGES[type]}
    </div>
  )
}