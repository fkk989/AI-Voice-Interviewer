// src/components/layout/Sidebar.tsx
import { X } from "lucide-react";
import { NavLink } from "react-router-dom";
import {
  NAV_ITEMS,
  PUBLIC_NAV_ITEMS,
  resolvePath,
  type NavContext,
} from "@/constants/nav";
import type { Role } from "@/constants/roles";
import { cn } from "@/lib/utils";
import { useMyCompanies } from "@/hooks/useCompany";
import { useAuthStore } from "@/stores/auth.store";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const user = useAuthStore((s) => s.user);
  const role = user?.role as Role | undefined;
  const { data: companies } = useMyCompanies();

  const ctx: NavContext = { primaryCompanyId: companies?.[0]?._id ?? null };

  const items = role
    ? NAV_ITEMS.filter((item) => item.roles.includes(role))
    : PUBLIC_NAV_ITEMS;

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 shrink-0 transform border-r border-white/10 bg-[#0a0913] p-4 transition-transform duration-200 md:sticky md:top-14 md:h-[calc(100svh-3.5rem)] md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="mb-4 flex items-center justify-between md:hidden">
          <span className="text-sm font-semibold text-white/80">Menu</span>
          <button onClick={onClose} aria-label="Close menu">
            <X className="h-5 w-5 text-white/60" />
          </button>
        </div>
        <nav className="space-y-1">
          {items.map((item) => {
            const params = "params" in item ? item.params?.(ctx) : null;
            if ("params" in item && !params) return null; // skip if dynamic segment unresolved

            const path = resolvePath(item.to, params ?? undefined);
            const Icon = item.icon;

            return (
              <NavLink
                key={item.label}
                to={path}
                onClick={onClose}
                end
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white",
                    isActive && "bg-violet-500/10 text-violet-400",
                  )
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
