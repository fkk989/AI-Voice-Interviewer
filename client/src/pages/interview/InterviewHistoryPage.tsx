import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageLoader } from '@/components/layout/PageLoader'
import { InterviewStatusBadge } from '@/components/interview/InterviewStatusBadge'
import { AppSelect } from '@/components/common/AppSelect'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'
import { useMyInterviews } from '@/hooks/useInterview'
import { formatDate } from '@/lib/format'
import type { InterviewSessionStatus } from '@/types/interview'
import type { MySessionsFilters } from '@/api/interview'
import { AppPagination } from '@/components/common/AppPagination'

const STATUS_OPTIONS: InterviewSessionStatus[] = [
  'PENDING',
  'ONGOING',
  'COMPLETED',
  'RESULTS_REQUESTED',
  'EVALUATED',
  'ABANDONED',
  'CANCELLED',
]

export function InterviewHistoryPage() {
  const navigate = useNavigate()
  const [filters, setFilters] = useState<MySessionsFilters>({ page: 1, limit: 10 })
  const { data, isPending, isError } = useMyInterviews(filters)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Interview history</h1>
          <p className="mt-1 text-sm text-white/50">
            {data?.pagination.total ?? 0} total interviews
          </p>
        </div>
        <AppSelect
          value={filters.status ?? ''}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              status: (e.target.value || undefined) as InterviewSessionStatus | undefined,
              page: 1,
            }))
          }
          placeholder="All statuses"
          className="w-[200px]"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s.replace('_', ' ')}
            </option>
          ))}
        </AppSelect>
      </div>

      {isPending && <PageLoader />}
      {isError && <p className="text-sm text-red-400">Failed to load interview history.</p>}

      {data && data.sessions.length === 0 && (
        <div className="rounded-xl border border-white/10 bg-white/3 py-16 text-center">
          <p className="text-sm text-white/50">No interviews yet.</p>
          <Button className="mt-4" variant="secondary" onClick={() => navigate(ROUTES.JOBS)}>
            Browse jobs
          </Button>
        </div>
      )}

      {data && data.sessions.length > 0 && (
        <div className="space-y-3">
          {data.sessions.map((session) => (
            <button
              key={session._id}
              onClick={() => {
                if (session.status === 'EVALUATED') {
                  navigate(`/interview/${session._id}/results`)
                } else if (session.status === 'PENDING' || session.status === 'ONGOING') {
                  navigate(`/interview/${session._id}`)
                }
              }}
              className="flex w-full flex-col gap-2 rounded-xl border border-white/10 bg-white/3 p-4 text-left transition-colors hover:border-violet-500/40 hover:bg-white/5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium text-white">{session.jobId.title}</p>
                <p className="mt-0.5 text-sm text-white/50">{session.jobId.role}</p>
                <p className="mt-1 text-xs text-white/40">
                  {session.startedAt ? formatDate(session.startedAt) : formatDate(session.createdAt)}
                  {' · '}
                  {session.questionCount}/{session.maxQuestions} questions
                </p>
              </div>
              <InterviewStatusBadge status={session.status} />
            </button>
          ))}
        </div>
      )}

      {data && (
        <AppPagination
          page={data.pagination.page}
          totalPages={data.pagination.totalPages}
          onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
        />
      )}
    </div>
  )
}