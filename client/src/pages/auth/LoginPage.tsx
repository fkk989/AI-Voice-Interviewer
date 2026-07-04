import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router-dom'
import { AuthCard } from '@/components/auth/AuthCard'
import { FormField } from '@/components/auth/FormField'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'
import { useSignin } from '@/hooks/useAuth'
import { getErrorMessage } from '@/lib/error'
import { loginSchema, type LoginInput } from '@/lib/validations/auth.schema'

export function LoginPage() {
  const location = useLocation()
  const justSignedUp = (location.state as { justSignedUp?: boolean } | null)
    ?.justSignedUp

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) })

  const signin = useSignin()

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to continue"
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to={ROUTES.SIGNUP_CANDIDATE} className="text-violet-400 hover:underline">
            Sign up
          </Link>
        </>
      }
    >
      {justSignedUp && (
        <p className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-400">
          Account created. Please verify your email before signing in.
        </p>
      )}
      <form
        onSubmit={handleSubmit((data) => signin.mutate(data))}
        className="space-y-4"
      >
        <FormField label="Email" name="email" type="email" register={register} error={errors.email} />
        <FormField label="Password" name="password" type="password" register={register} error={errors.password} />
        {signin.isError && (
          <p className="text-sm text-red-400">{getErrorMessage(signin.error)}</p>
        )}
        <Button type="submit" className="w-full" disabled={signin.isPending}>
          {signin.isPending ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>
    </AuthCard>
  )
}