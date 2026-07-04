// src/pages/guest/GuestStartPage.tsx
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { AuthCard } from '@/components/auth/AuthCard'
import { FormField } from '@/components/auth/FormField'
import { Button } from '@/components/ui/button'
import { useGuestStart } from '@/hooks/useGuest'
import { guestStartSchema, type GuestStartInput } from '@/lib/validations/guest.schema'
import { getErrorMessage } from '@/lib/error'
import { useSearchParams } from 'react-router-dom'

export function GuestStartPage() {

  const [searchParams] = useSearchParams()
  const jobId = searchParams.get('jobId') as string;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Omit<GuestStartInput, "jobId">>({ resolver: zodResolver(guestStartSchema.omit({ jobId: true })) })

  const guestStart = useGuestStart()

  const onSubmit = (data: Omit<GuestStartInput, "jobId">) => {
    guestStart.mutate({ ...data, jobId })
  }

  if (guestStart.isSuccess) {
    return (
      <AuthCard title="Check your email">
        <p className="text-sm text-white/60">
          We've sent a verification link to your email. Click it to start your interview.
        </p>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Start as guest"
      subtitle="Take an interview without creating an account"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <FormField label="Full name" name="name" register={register} error={errors.name} />
        <FormField label="Email" name="email" type="email" register={register} error={errors.email} />
        {guestStart.isError && (
          <p className="text-sm text-red-400">{getErrorMessage(guestStart.error)}</p>
        )}
        <Button type="submit" className="w-full" disabled={guestStart.isPending}>
          {guestStart.isPending ? 'Wait...' : 'Continue'}
        </Button>
      </form>
    </AuthCard>
  )
}