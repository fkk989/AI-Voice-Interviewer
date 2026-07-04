import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { AuthCard } from '@/components/auth/AuthCard'
import { FormField } from '@/components/auth/FormField'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'
import { useSignupCompany } from '@/hooks/useAuth'
import { getErrorMessage } from '@/lib/error'
import {
  signupCompanySchema,
  type SignupCompanyInput,
} from '@/lib/validations/auth.schema'

export function SignupCompanyPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupCompanyInput>({
    resolver: zodResolver(signupCompanySchema),
  })

  const signup = useSignupCompany()

  return (
    <AuthCard
      title="Create company account"
      subtitle="Set up your hiring workspace"
      footer={
        <div className="space-y-2">
          <p>
            Already have an account?{' '}
            <Link to={ROUTES.LOGIN} className="text-violet-400 hover:underline">
              Sign in
            </Link>
          </p>
          <p>
            Looking for a job?{' '}
            <Link to={ROUTES.SIGNUP_CANDIDATE} className="text-violet-400 hover:underline">
              Sign up as a candidate
            </Link>
          </p>
        </div>
      }
    >
      <form
        onSubmit={handleSubmit((data) => signup.mutate(data))}
        className="space-y-4"
      >
        <FormField label="Your name" name="name" register={register} error={errors.name} />
        <FormField label="Company name" name="company" register={register} error={errors.company} />
        <FormField label="Email" name="email" type="email" register={register} error={errors.email} />
        <FormField label="Password" name="password" type="password" register={register} error={errors.password} />
        {signup.isError && (
          <p className="text-sm text-red-400">{getErrorMessage(signup.error)}</p>
        )}
        <Button type="submit" className="w-full" disabled={signup.isPending}>
          {signup.isPending ? 'Creating account...' : 'Create company account'}
        </Button>
      </form>
    </AuthCard>
  )
}