import { useEffect, useRef } from 'react'
import { TranscriptMessage } from './TranscriptMessage'
import type { TranscriptEntry } from '@/types/interview'

interface TranscriptProps {
    entries: TranscriptEntry[]
}

export function Transcript({ entries }: TranscriptProps) {
    const bottomRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [entries])

    return (
        <div className="flex h-full w-full flex-col gap-3 overflow-y-auto rounded-xl border border-white/10 bg-white/3 p-4">
            {entries.length === 0 && (
                <p className="text-center text-sm text-white/40">Transcript will appear here</p>
            )}
            {entries.map((entry) => (
                <TranscriptMessage key={entry.id} entry={entry} />
            ))}
            <div ref={bottomRef} />
        </div>
    )
}