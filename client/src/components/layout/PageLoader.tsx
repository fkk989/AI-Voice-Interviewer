import { Spinner } from '@/components/ui/Spinner'

export function PageLoader() {
  return (
    <div className="flex min-h-[60svh] items-center justify-center">
      <Spinner className="h-8 w-8" />
    </div>
  )
}