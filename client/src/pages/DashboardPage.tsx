import { PageLoader } from '@/components/layout/PageLoader'
import { CandidateDashboard } from '@/components/dashboard/CandidateDashboard'
import { CompanyDashboard } from '@/components/dashboard/CompanyDashboard'
import { AdminDashboard } from '@/components/dashboard/AdminDashboard'
import { ROLES, type Role } from '@/constants/roles'
import { useAuthStore } from '@/stores/auth.store'

export function DashboardPage() {
    const user = useAuthStore((s) => s.user)
    const role = user?.role as Role | undefined

    if (!role) return <PageLoader />

    switch (role) {
        case ROLES.CANDIDATE:
            return <CandidateDashboard />
        case ROLES.COMPANY_ADMIN:
        case ROLES.RECRUITER:
            return <CompanyDashboard />
        case ROLES.ADMIN:
            return <AdminDashboard />
        default:
            return null
    }
}