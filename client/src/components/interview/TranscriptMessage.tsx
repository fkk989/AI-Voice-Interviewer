import type { TranscriptEntry } from '@/types/interview'

export function TranscriptMessage({ entry }: { entry: TranscriptEntry }) {
  const isAi = entry.role === "AI"

  return (
    <div className={`flex ${isAi ? 'justify-start' : 'justify-end'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${isAi
          ? 'bg-white/5 text-white/85'
          : 'bg-violet-500/15 text-white/90'
          }`}
      >
        {entry.text}
        {entry.isStreaming && (
          <span className="ml-1 inline-block h-3 w-1.5 animate-pulse bg-white/40" />
        )}
      </div>
    </div>
  )
}