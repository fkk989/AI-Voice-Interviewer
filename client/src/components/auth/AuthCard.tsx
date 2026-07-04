import { type ReactNode } from "react";

interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-white/10 bg-white/3 p-5 shadow-xl backdrop-blur-sm">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold text-white">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-white/50">{subtitle}</p>}
      </div>
      <div className="w-full">
        {children}
      </div>
      {footer && (
        <div className="mt-6 text-center text-sm text-white/50">{footer}</div>
      )}
    </div>
  );
}
