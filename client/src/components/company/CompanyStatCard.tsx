import type { ComponentType } from "react";

interface CompanyStatCardProps {
  label: string;
  value: number;
  icon: ComponentType<{ className?: string }>;
}

export function CompanyStatCard({
  label,
  value,
  icon: Icon,
}: CompanyStatCardProps) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/3 p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-white/50">{label}</p>
        <Icon className="h-4 w-4 text-violet-400" />
      </div>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}
