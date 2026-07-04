import { Briefcase, Building2, Users } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageLoader } from '@/components/layout/PageLoader'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'
import { useAdminStats } from '@/hooks/useAdmin'

export function AdminDashboard() {
  const navigate = useNavigate()
  const { data: stats, isPending } = useAdminStats()

  if (isPending) return <PageLoader />
  if (!stats) return <p className="text-sm text-red-400">Failed to load stats.</p>

  const roleColors: Record<string, string> = {
    candidate: 'text-emerald-400',
    recruiter: 'text-violet-400',
    company_admin: 'text-blue-400',
    admin: 'text-rose-400',
    guest: 'text-white/40',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Platform overview</h1>
        <p className="mt-1 text-sm text-white/50">Admin dashboard</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-white/3 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/50">Total users</p>
            <Users className="h-4 w-4 text-violet-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">{stats.totalUsers}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/3 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/50">Total companies</p>
            <Building2 className="h-4 w-4 text-violet-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">{stats.totalCompanies}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/3 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/50">Total jobs</p>
            <Briefcase className="h-4 w-4 text-violet-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">{stats.totalJobs}</p>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/3 p-4">
        <h2 className="mb-3 text-sm font-medium text-white/80">Users by role</h2>
        <div className="flex flex-wrap gap-4">
          {Object.entries(stats.usersByRole).map(([role, count]) => (
            <div key={role} className="flex items-center gap-2">
              <span className={`text-sm font-medium capitalize ${roleColors[role] ?? 'text-white'}`}>
                {role.replace('_', ' ')}
              </span>
              <span className="text-sm text-white/40">({count})</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button onClick={() => navigate(ROUTES.ADMIN_USERS)}>Manage users</Button>
        <Button variant="secondary" onClick={() => navigate(ROUTES.ADMIN_COMPANIES)}>
          Manage companies
        </Button>
      </div>
    </div>
  )
}