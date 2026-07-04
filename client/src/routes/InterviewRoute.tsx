import { Navigate, Outlet } from 'react-router-dom'
import { ROUTES } from '@/constants/routes'
import { ROLES } from '@/constants/roles'
import { useAuthStore } from '@/stores/auth.store'

export function InterviewRoute() {
  const { isAuthenticated, user } = useAuthStore()

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} replace />
  }

  const allowed = user.role === ROLES.CANDIDATE || user.role === ROLES.GUEST
  if (!allowed) {
    return <Navigate to={ROUTES.HOME} replace />
  }

  return <Outlet />
}
