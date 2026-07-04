import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router-dom'
import { AuthCard } from '@/components/auth/AuthCard'
import { FormField } from '@/components/auth/FormField'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'
import { useAcceptInvite, useVerifyInvite } from '@/hooks/useAuth'
import { getErrorMessage } from '@/lib/error'
import { acceptInviteSchema, type AcceptInviteInput } from '@/lib/validations/auth.schema'

export function AcceptInvitePage() {
    const [searchParams] = useSearchParams()
    const token = searchParams.get('token') ?? ''

    const { data: invite, isPending, isError, error } = useVerifyInvite(token)
    const acceptInvite = useAcceptInvite()

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<AcceptInviteInput>({ resolver: zodResolver(acceptInviteSchema) })

    if (!token) {
        return (
            <AuthCard title="Invalid invite link">
                <p className="text-sm text-white/60">This invite link is missing a token.</p>
                <Button asChild className="mt-4 w-full">
                    <Link to={ROUTES.LOGIN}>Go to login</Link>
                </Button>
            </AuthCard>
        )
    }

    if (isPending) {
        return (
            <AuthCard title="Verifying invite">
                <p className="text-sm text-white/60">Checking your invite link...</p>
            </AuthCard>
        )
    }

    if (isError) {
        return (
            <AuthCard title="Invite expired or invalid">
                <p className="text-sm text-red-400">{getErrorMessage(error)}</p>
                <Button asChild className="mt-4 w-full" variant="secondary">
                    <Link to={ROUTES.LOGIN}>Go to login</Link>
                </Button>
            </AuthCard>
        )
    }

    const onSubmit = (data: AcceptInviteInput) => {
        acceptInvite.mutate({ token, ...data })
    }

    return (
        <AuthCard
            title="Join the team"
            subtitle={`You've been invited to join ${invite?.companyName}`}
        >
            <div className="mb-4 rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-white/60">
                {invite?.email}
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    label="Full name"
                    name="name"
                    register={register}
                    error={errors.name}
                    placeholder="Your name"
                />
                <FormField
                    label="Password"
                    name="password"
                    type="password"
                    register={register}
                    error={errors.password}
                    placeholder="Create a password"
                />
                <p className="text-xs text-white/40">
                    Already have an account? Leave name and password blank — this company will be added to your profile.
                </p>
                {acceptInvite.isError && (
                    <p className="text-sm text-red-400">{getErrorMessage(acceptInvite.error)}</p>
                )}
                <Button type="submit" className="w-full" disabled={acceptInvite.isPending}>
                    {acceptInvite.isPending ? 'Joining...' : 'Accept invite'}
                </Button>
            </form>
        </AuthCard>
    )
}