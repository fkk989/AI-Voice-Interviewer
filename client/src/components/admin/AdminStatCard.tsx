import type { ComponentType } from 'react'

interface AdminStatCardProps {
  label: string
  value: number
  icon: ComponentType<{ className?: string }>
  className?: string
}

export function AdminStatCard({ label, value, icon: Icon, className }: AdminStatCardProps) {
  return (
    <div className={`rounded-xl border border-white/10 bg-white/3 p-4 ${className ?? ''}`}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-white/50">{label}</p>
        <Icon className="h-4 w-4 text-violet-400" />
      </div>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
    </div>
  )
}