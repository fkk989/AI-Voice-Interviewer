import { useParams } from 'react-router-dom'
import { PageLoader } from '@/components/layout/PageLoader'
import { InterviewResults } from '@/components/interview/InterviewResults'
import { useInterviewResults } from '@/hooks/useInterview'

export function InterviewResultsPage() {
    const { sessionId } = useParams<{ sessionId: string }>()
    const { data, isPending, isError } = useInterviewResults(sessionId ?? '')

    if (isPending) return <PageLoader />
    if (isError) return <p className="text-sm text-red-400">Failed to load results.</p>

    if (data?.status === 'PENDING') {
        return (
            <div className="mx-auto max-w-md py-16 text-center">
                <p className="text-sm text-white/60">Your results are still being processed...</p>
            </div>
        )
    }

    if (!data?.evaluation) {
        return <p className="text-sm text-white/50">No results available.</p>
    }

    return (
        <div className="mx-auto max-w-2xl">
            <h1 className="mb-6 text-2xl font-semibold text-white">Interview Results</h1>
            <InterviewResults evaluation={data.evaluation} />
        </div>
    )
}