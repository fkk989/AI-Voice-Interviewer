import { useEffect } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AuthCard } from '@/components/auth/AuthCard'
import { ROUTES } from '@/constants/routes'
import { useGuestVerify } from '@/hooks/useGuest'
import { useAuthStore } from '@/stores/auth.store'
import { getErrorMessage } from '@/lib/error'

export function GuestVerifyPage() {
    const { token } = useParams<{ token: string }>()
    const [searchParams] = useSearchParams()
    const jobId = searchParams.get('jobId')

    const navigate = useNavigate()
    const setGuestAuth = useAuthStore((s) => s.setGuestAuth)

    const { data, isPending, isError, error } = useGuestVerify(token ?? '')

    useEffect(() => {
        if (data) {
            setGuestAuth(data.accessToken, data.guest)
            navigate(jobId ? `/interview/start/${jobId}` : ROUTES.JOBS)
        }
    }, [data, setGuestAuth, navigate, jobId])

    if (isPending) {
        return (
            <AuthCard title="Verifying...">
                <p className="text-sm text-white/60">Confirming your email, please wait.</p>
            </AuthCard>
        )
    }

    if (isError) {
        return (
            <AuthCard title="Verification failed">
                <p className="text-sm text-red-400">{getErrorMessage(error)}</p>
            </AuthCard>
        )
    }

    return null
}