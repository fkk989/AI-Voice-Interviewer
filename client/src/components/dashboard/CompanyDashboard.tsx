import { Briefcase, CheckCircle, ClipboardList, FileCheck, Plus, Users } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageLoader } from '@/components/layout/PageLoader'
import { AppSelect } from '@/components/common/AppSelect'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'
import { useMyCompanies, useCompanyStats } from '@/hooks/useCompany'

function StatCard({ label, value, icon: Icon }: { label: string; value: number; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/3 p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-white/50">{label}</p>
        <Icon className="h-4 w-4 text-violet-400" />
      </div>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
    </div>
  )
}

export function CompanyDashboard() {
  const navigate = useNavigate()
  const { data: companies, isPending: companiesPending } = useMyCompanies()
  const [selectedId, setSelectedId] = useState<string>('')


  if (companies?.length && !selectedId) {
    setSelectedId(companies[0]._id) // 
  }

  const selectedCompany = companies?.find((c) => c._id === selectedId)
  const { data: stats, isPending: statsPending } = useCompanyStats(selectedId)

  if (companiesPending) return <PageLoader />

  if (!companies?.length) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-xl font-semibold text-white">No company yet</h1>
        <p className="mt-2 text-sm text-white/50">
          Create a company to start posting jobs and managing recruiters.
        </p>
        <Button className="mt-6" onClick={() => navigate(ROUTES.COMPANY_CREATE)}>
          Create company
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">
            {selectedCompany?.name ?? '...'}
          </h1>
          <p className="mt-1 text-sm text-white/50">Company dashboard</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {companies.length > 1 && (
            <AppSelect
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-[200px]"
            >
              {companies.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </AppSelect>
          )}
          <Button onClick={() => navigate(ROUTES.JOB_CREATE)}>
            <Plus className="mr-2 h-4 w-4" /> Post job
          </Button>
          {selectedId && (
            <Button
              variant="secondary"
              onClick={() => navigate(ROUTES.COMPANY_DETAIL.replace(':id', selectedId))}
            >
              View company
            </Button>
          )}
        </div>
      </div>

      {statsPending ? (
        <PageLoader />
      ) : stats ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard label="Total jobs" value={stats.totalJobs} icon={Briefcase} />
          <StatCard label="Active jobs" value={stats.activeJobs} icon={CheckCircle} />
          <StatCard label="Recruiters" value={stats.totalRecruiters} icon={Users} />
          <StatCard label="Total interviews" value={stats.totalInterviews} icon={ClipboardList} />
          <StatCard label="Completed" value={stats.completedInterviews} icon={FileCheck} />
          <StatCard label="Evaluated" value={stats.evaluatedInterviews} icon={FileCheck} />
        </div>
      ) : null}

      {selectedId && (
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => navigate(ROUTES.JOBS_MANAGE)}>
            Manage jobs
          </Button>
          <Button
            variant="secondary"
            onClick={() => navigate(ROUTES.COMPANY_RECRUITERS.replace(':id', selectedId))}
          >
            Recruiters
          </Button>
          <Button
            variant="secondary"
            onClick={() => navigate(ROUTES.COMPANY_CANDIDATES.replace(':id', selectedId))}
          >
            Candidates
          </Button>
        </div>
      )}
    </div>
  )
}