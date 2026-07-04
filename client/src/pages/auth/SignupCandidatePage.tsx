import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { AuthCard } from '@/components/auth/AuthCard'
import { FormField } from '@/components/auth/FormField'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'
import { useSignupCandidate } from '@/hooks/useAuth'
import { getErrorMessage } from '@/lib/error'
import {
  signupCandidateSchema,
  type SignupCandidateInput,
} from '@/lib/validations/auth.schema'

export function SignupCandidatePage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupCandidateInput>({
    resolver: zodResolver(signupCandidateSchema),
  })

  const signup = useSignupCandidate()

  return (
    <AuthCard
      title="Create your account"
      subtitle="Sign up as a candidate"
      footer={
        <div className="space-y-2">
          <p>
            Already have an account?{' '}
            <Link to={ROUTES.LOGIN} className="text-violet-400 hover:underline">
              Sign in
            </Link>
          </p>
          <p>
            Hiring instead?{' '}
            <Link to={ROUTES.SIGNUP_COMPANY} className="text-violet-400 hover:underline">
              Create a company account
            </Link>
          </p>
        </div>
      }
    >
      <form
        onSubmit={handleSubmit((data) => signup.mutate(data))}
        className="space-y-4"
      >
        <FormField label="Full name" name="name" register={register} error={errors.name} />
        <FormField label="Email" name="email" type="email" register={register} error={errors.email} />
        <FormField label="Password" name="password" type="password" register={register} error={errors.password} />
        {signup.isError && (
          <p className="text-sm text-red-400">{getErrorMessage(signup.error)}</p>
        )}
        <Button type="submit" className="w-full" disabled={signup.isPending}>
          {signup.isPending ? 'Creating account...' : 'Create account'}
        </Button>
      </form>
    </AuthCard>
  )
}