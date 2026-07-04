import { useNavigate } from 'react-router-dom'
import { Mic, Briefcase, CheckCircle2 } from 'lucide-react'
import { PageLoader } from '@/components/layout/PageLoader'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'
import { useMyInterviews } from '@/hooks/useInterview'
import { useProfile } from '@/hooks/useUser'
import { InterviewStatusBadge } from '@/components/interview/InterviewStatusBadge'
import { formatDate } from '@/lib/format'
import type { CandidateProfile } from '@/types/user'

export function CandidateDashboard() {
    const navigate = useNavigate()
    const { data: profile, isPending: profilePending } = useProfile()
    const { data, isPending: interviewsPending } = useMyInterviews({ page: 1, limit: 5 })

    if (profilePending) return <PageLoader />

    const candidateProfile = profile as CandidateProfile

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold text-white">
                    Welcome back, {candidateProfile?.name ?? 'there'}
                </h1>
                <p className="mt-1 text-sm text-white/50">Here's your interview activity</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-white/3 p-4">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-white/50">Total interviews</p>
                        <Mic className="h-4 w-4 text-violet-400" />
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-white">
                        {candidateProfile?.interviewCount ?? 0}
                    </p>
                </div>
                <div
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/3 p-4 transition-colors hover:border-violet-500/40"
                    onClick={() => navigate(ROUTES.JOBS)}
                >
                    <div>
                        <p className="text-sm text-white/50">Browse jobs</p>
                        <p className="mt-1 text-sm font-medium text-violet-400">Find your next role →</p>
                    </div>
                    <Briefcase className="h-5 w-5 text-violet-400" />
                </div>
            </div>

            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-medium text-white/80">Recent interviews</h2>
                    <button
                        onClick={() => navigate(ROUTES.INTERVIEW_HISTORY)}
                        className="text-xs text-violet-400 hover:underline"
                    >
                        View all
                    </button>
                </div>

                {interviewsPending ? (
                    <PageLoader />
                ) : !data?.sessions.length ? (
                    <div className="rounded-xl border border-white/10 bg-white/3 py-10 text-center">
                        <CheckCircle2 className="mx-auto h-8 w-8 text-white/20" />
                        <p className="mt-2 text-sm text-white/50">No interviews yet</p>
                        <Button className="mt-4" onClick={() => navigate(ROUTES.JOBS)}>
                            Browse jobs
                        </Button>
                    </div>
                ) : (
                    data.sessions.map((session) => (
                        <button
                            key={session._id}
                            onClick={() => {
                                if (session.status === 'EVALUATED') {
                                    navigate(`/interviews/${session._id}/results`)
                                } else if (session.status === 'PENDING' || session.status === 'ONGOING') {
                                    navigate(ROUTES.INTERVIEW.replace(':sessionId', session._id))
                                }
                            }}
                            className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/3 px-4 py-3 text-left transition-colors hover:border-violet-500/40 hover:bg-white/5"
                        >
                            <div>
                                <p className="text-sm font-medium text-white">{session.jobId.title}</p>
                                <p className="mt-0.5 text-xs text-white/40">
                                    {session.startedAt ? formatDate(session.startedAt) : formatDate(session.createdAt)}
                                </p>
                            </div>
                            <InterviewStatusBadge status={session.status} />
                        </button>
                    ))
                )}
            </div>
        </div>
    )
}