import { formatCountdown } from '@/lib/formatCountdown'

interface SessionHeaderProps {
  aiName: string
  remainingSec: number
  roleLabel?: string
  timerLabel?: string
}

export function SessionHeader({
  aiName,
  remainingSec,
  roleLabel = 'AI interviewer',
  timerLabel = 'Time left',
}: SessionHeaderProps) {
  const isLow = remainingSec <= 60

  return (
    <header className='w-full flex justify-center items-start'>
      <div className="flex w-full max-w-3xl items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
        <div className="flex flex-col items-start gap-0.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-white/50">
            {roleLabel}
          </span>
          <span className="bg-linear-to-r from-white via-emerald-200 to-violet-300 bg-clip-text text-xl font-bold text-transparent sm:text-2xl">
            {aiName}
          </span>
        </div>
        <div className="flex flex-col items-end gap-0.5" aria-live="polite" aria-atomic="true">
          <span className="text-xs font-semibold text-white/50">{timerLabel}</span>
          <span
            className={`tabular-nums text-xl font-bold sm:text-2xl ${isLow ? 'text-red-400' : 'text-emerald-300'
              }`}
          >
            {formatCountdown(remainingSec)}
          </span>
        </div>
      </div>
    </header>
  )
}