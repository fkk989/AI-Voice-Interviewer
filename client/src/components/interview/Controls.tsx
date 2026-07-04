import { Mic, MicOff, PhoneOff } from 'lucide-react'

interface ControlsProps {
  listening: boolean
  onToggleMic: () => void
  onEndCall: () => void
  disabled?: boolean
}

export function Controls({ listening, onToggleMic, onEndCall, disabled }: ControlsProps) {
  return (
    <section className="flex flex-wrap items-center justify-center gap-3" aria-label="Call controls">
      <button
        type="button"
        onClick={onToggleMic}
        disabled={disabled}
        aria-label={listening ? 'Stop microphone' : 'Start microphone'}
        aria-pressed={listening}
        className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-gradient-to-br from-emerald-700/40 to-slate-700/40 text-white shadow-lg transition hover:border-white/25 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {listening ?<Mic size={22} strokeWidth={2} />  :<MicOff size={22} strokeWidth={2} /> }
      </button>
      <button
        type="button"
        onClick={onEndCall}
        aria-label="End call"
        className="flex h-12 w-12 items-center justify-center rounded-full border border-rose-400/35 bg-gradient-to-br from-rose-900/55 to-rose-950/40 text-rose-100 transition hover:border-rose-400/45"
      >
        <PhoneOff size={22} strokeWidth={2} />
      </button>
    </section>
  )
}