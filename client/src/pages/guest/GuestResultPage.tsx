// src/pages/guest/GuestResultsPage.tsx (refactor to use shared component)
import { useParams } from 'react-router-dom'
import { PageLoader } from '@/components/layout/PageLoader'
import { InterviewResults } from '@/components/interview/InterviewResults'
import { useGuestResults } from '@/hooks/useGuest'

export function GuestResultsPage() {
  const { token } = useParams<{ token: string }>()
  const { data, isPending, isError } = useGuestResults(token ?? '')

  if (isPending) return <PageLoader />
  if (isError || !data) {
    return <p className="text-sm text-red-400">Failed to load results.</p>
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h1 className="text-2xl font-semibold text-white">Your Interview Results</h1>
      {data.sessions.length === 0 ? (
        <p className="text-sm text-white/50">No interviews found.</p>
      ) : (
        data.sessions.map((session) =>
          session.evaluation ? (
            <InterviewResults
              key={session._id}
              evaluation={session.evaluation}
              jobTitle={session.jobId.title}
            />
          ) : null,
        )
      )}
    </div>
  )
}