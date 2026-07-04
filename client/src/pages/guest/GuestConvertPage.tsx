import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { AuthCard } from '@/components/auth/AuthCard'
import { FormField } from '@/components/auth/FormField'
import { Button } from '@/components/ui/button'
import { useGuestConvert } from '@/hooks/useGuest'
import { getErrorMessage } from '@/lib/error'
import { guestConvertSchema, type GuestConvertInput } from '@/lib/validations/guest.schema'

export function GuestConvertPage() {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<GuestConvertInput>({ resolver: zodResolver(guestConvertSchema) })

    const guestConvert = useGuestConvert()

    return (
        <AuthCard
            title="Save your progress"
            subtitle="Create a password to convert your guest session into a full account"
        >
            <form
                onSubmit={handleSubmit((data) => guestConvert.mutate(data))}
                className="space-y-4"
            >
                <FormField
                    label="Password"
                    name="password"
                    type="password"
                    register={register}
                    error={errors.password}
                />
                {guestConvert.isError && (
                    <p className="text-sm text-red-400">{getErrorMessage(guestConvert.error)}</p>
                )}
                <Button type="submit" className="w-full" disabled={guestConvert.isPending}>
                    {guestConvert.isPending ? 'Converting...' : 'Create account'}
                </Button>
            </form>
        </AuthCard>
    )
}