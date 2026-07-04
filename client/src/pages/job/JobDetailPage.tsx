import { Clock, ListChecks, TrendingUp } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { PageLoader } from '@/components/layout/PageLoader'
import { Button } from '@/components/ui/button'
import { can } from '@/constants/permissions'
import { ROLES, type Role } from '@/constants/roles'
import { ROUTES } from '@/constants/routes'
import { useDeleteJob, useJob, useToggleJobActive } from '@/hooks/useJobs'
import { useAuthStore } from '@/stores/auth.store'

export function JobDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const role = user?.role as Role | undefined

  const { data: job, isPending, isError } = useJob(id!)
  const toggleActive = useToggleJobActive()
  const deleteJob = useDeleteJob()

  const isGuest = role === ROLES.GUEST
  const isCandidate = role === ROLES.CANDIDATE
  const isLoggedOut = !role

  if (isPending) return <PageLoader />
  if (isError || !job) {
    return <p className="text-sm text-red-400">Failed to load job.</p>
  }

  const canManage = !!role && can(role, 'job', 'update')
  const canDelete = !!role && can(role, 'job', 'delete')

  const handleDelete = async () => {
    if (!confirm('Delete this job? This cannot be undone.')) return
    await deleteJob.mutateAsync(job._id)
    navigate(ROUTES.JOBS)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-white">{job.title}</h1>
            {!job.isActive && (
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-white/50">
                Inactive
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-white/50">{job.role}</p>
        </div>

        {job.isActive && (isCandidate || isGuest) && (
          <Button onClick={() => navigate(`/interview/start/${job._id}`)}>
            Start Interview
          </Button>
        )}
        {job.isActive && isLoggedOut && (
          <Button onClick={() => navigate(`${ROUTES.GUEST_START}?jobId=${job._id}`)}>
            Apply as Guest
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-4 text-sm text-white/60">
        <span className="flex items-center gap-1.5">
          <TrendingUp className="h-4 w-4" /> {job.experienceLevel} · {job.difficulty}
        </span>
        {job.interviewDurationMinutes && (
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" /> {job.interviewDurationMinutes} min
          </span>
        )}
        {job.maxQuestions && (
          <span className="flex items-center gap-1.5">
            <ListChecks className="h-4 w-4" /> {job.maxQuestions} questions
          </span>
        )}
      </div>

      <section>
        <h2 className="mb-2 text-sm font-medium text-white/80">Description</h2>
        <p className="whitespace-pre-line text-sm text-white/60">{job.description}</p>
      </section>

      {!!job.topicsToCover?.length && (
        <section>
          <h2 className="mb-2 text-sm font-medium text-white/80">Topics covered</h2>
          <div className="flex flex-wrap gap-2">
            {job.topicsToCover.map((topic) => (
              <span
                key={topic}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/60"
              >
                {topic}
              </span>
            ))}
          </div>
        </section>
      )}

      {!!job.mustAskTopics?.length && (
        <section>
          <h2 className="mb-2 text-sm font-medium text-white/80">Must-ask topics</h2>
          <div className="flex flex-wrap gap-2">
            {job.mustAskTopics.map((topic) => (
              <span
                key={topic}
                className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs text-violet-300"
              >
                {topic}
              </span>
            ))}
          </div>
        </section>
      )}

      {(canManage || canDelete) && (
        <div className="flex flex-wrap gap-3 border-t border-white/10 pt-4">
          {canManage && (
            <>
              <Button variant="secondary" onClick={() => navigate(`${ROUTES.JOBS}/${job._id}/edit`)}>
                Edit
              </Button>
              <Button
                variant="secondary"
                onClick={() => toggleActive.mutate(job._id)}
                disabled={toggleActive.isPending}
              >
                {job.isActive ? 'Deactivate' : 'Activate'}
              </Button>
            </>
          )}
          {canDelete && (
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteJob.isPending}
            >
              Delete
            </Button>
          )}
        </div>
      )}
    </div>
  )
}