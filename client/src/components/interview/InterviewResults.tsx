import { CheckCircle2, XCircle } from 'lucide-react'
import type { Evaluation } from '@/types/interview'

interface InterviewResultsProps {
  evaluation: Evaluation
  jobTitle?: string
}

function ScoreBar({ label, score }: { label: string; score: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-white/70">{label}</span>
        <span className="font-medium text-white">{score}/10</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-violet-500"
          style={{ width: `${score * 10}%` }}
        />
      </div>
    </div>
  )
}

export function InterviewResults({ evaluation, jobTitle }: InterviewResultsProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-white/10 bg-white/3 p-6 text-center">
        {jobTitle && <p className="text-sm text-white/50">{jobTitle}</p>}
        <p className="mt-1 text-4xl font-semibold text-white">
          {evaluation.overallScore}
          <span className="text-lg text-white/40">/10</span>
        </p>
        <p className="mt-2 text-sm text-white/60">{evaluation.hiringRecommendation}</p>
      </div>

      <div className="space-y-4 rounded-xl border border-white/10 bg-white/3 p-6">
        <ScoreBar label="Technical" score={evaluation.technicalScore} />
        <ScoreBar label="Communication" score={evaluation.communicationScore} />
        <ScoreBar label="Problem solving" score={evaluation.problemSolvingScore} />
      </div>

      <div className="rounded-xl border border-white/10 bg-white/3 p-6">
        <h3 className="text-sm font-medium text-white/80">Summary</h3>
        <p className="mt-2 text-sm text-white/60">{evaluation.summary}</p>
      </div>

      {!!evaluation.strengths?.length && (
        <div className="rounded-xl border border-white/10 bg-white/3 p-6">
          <h3 className="flex items-center gap-2 text-sm font-medium text-white/80">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Strengths
          </h3>
          <ul className="mt-3 space-y-1.5">
            {evaluation.strengths.map((s, i) => (
              <li key={i} className="text-sm text-white/60">
                • {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {!!evaluation.weaknesses?.length && (
        <div className="rounded-xl border border-white/10 bg-white/3 p-6">
          <h3 className="flex items-center gap-2 text-sm font-medium text-white/80">
            <XCircle className="h-4 w-4 text-red-400" /> Areas to improve
          </h3>
          <ul className="mt-3 space-y-1.5">
            {evaluation.weaknesses.map((w, i) => (
              <li key={i} className="text-sm text-white/60">
                • {w}
              </li>
            ))}
          </ul>
        </div>
      )}

      {!!evaluation.recommendations?.length && (
        <div className="rounded-xl border border-white/10 bg-white/3 p-6">
          <h3 className="text-sm font-medium text-white/80">Recommendations</h3>
          <ul className="mt-3 space-y-1.5">
            {evaluation.recommendations.map((r, i) => (
              <li key={i} className="text-sm text-white/60">
                • {r}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}