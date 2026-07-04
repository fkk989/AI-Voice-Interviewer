import { Briefcase, Building2, Users } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AdminStatCard } from '@/components/admin/AdminStatCard'
import { PageLoader } from '@/components/layout/PageLoader'
import { Button } from '@/components/ui/button'
import { ROLES } from '@/constants/roles'
import { ROUTES } from '@/constants/routes'
import { useAdminStats } from '@/hooks/useAdmin'

export function AdminDashboardPage() {
    const navigate = useNavigate()
    const { data: stats, isPending, isError } = useAdminStats()

    if (isPending) return <PageLoader />
    if (isError || !stats) return <p className="text-sm text-red-400">Failed to load stats.</p>

    const roleColors: Record<string, string> = {
        [ROLES.CANDIDATE]: 'text-emerald-400',
        [ROLES.RECRUITER]: 'text-violet-400',
        [ROLES.COMPANY_ADMIN]: 'text-blue-400',
        [ROLES.ADMIN]: 'text-rose-400',
        [ROLES.GUEST]: 'text-white/40',
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold text-white">Platform overview</h1>
                <p className="mt-1 text-sm text-white/50">Admin dashboard</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <AdminStatCard label="Total users" value={stats.totalUsers} icon={Users} />
                <AdminStatCard label="Total companies" value={stats.totalCompanies} icon={Building2} />
                <AdminStatCard label="Total jobs" value={stats.totalJobs} icon={Briefcase} />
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