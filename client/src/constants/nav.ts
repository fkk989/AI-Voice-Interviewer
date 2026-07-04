import {
  Briefcase,
  Building2,
  LayoutDashboard,
  ShieldCheck,
  User,
  UserCog,
  Users,
} from "lucide-react";
import type { ComponentType } from "react";
import { ROLES, type Role } from "./roles";
import { ROUTES } from "./routes";

export interface NavItem {
  label: string;
  to: string;
  icon: ComponentType<{ className?: string }>;
  roles: Role[];
  /** params needed to resolve dynamic segments like ':id' in `to` */
  params?: (ctx: NavContext) => Record<string, string> | null;
}

export interface NavContext {
  primaryCompanyId?: string | null;
}

function resolvePath(template: string, params?: Record<string, string>) {
  if (!params) return template;
  return Object.entries(params).reduce(
    (path, [key, value]) => path.replace(`:${key}`, value),
    template,
  );
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    to: ROUTES.DASHBOARD,
    icon: LayoutDashboard,
    roles: [ROLES.ADMIN, ROLES.COMPANY_ADMIN, ROLES.RECRUITER, ROLES.CANDIDATE],
  },
  {
    label: "Jobs",
    to: ROUTES.JOBS,
    icon: Briefcase,
    roles: [ROLES.ADMIN, ROLES.CANDIDATE, ROLES.GUEST],
  },
  {
    label: "Manage Jobs",
    to: ROUTES.JOBS_MANAGE,
    icon: Briefcase,
    roles: [ROLES.COMPANY_ADMIN, ROLES.RECRUITER],
  },

  {
    label: "Companies",
    to: ROUTES.COMPANY,
    icon: Building2,
    roles: [ROLES.COMPANY_ADMIN],
  },
  {
    label: "Recruiters",
    to: ROUTES.COMPANY_RECRUITERS,
    icon: Users,
    roles: [ROLES.COMPANY_ADMIN],
    params: (ctx) =>
      ctx.primaryCompanyId ? { id: ctx.primaryCompanyId } : null,
  },
  {
    label: "Candidates",
    to: ROUTES.COMPANY_CANDIDATES,
    icon: UserCog,
    roles: [ROLES.COMPANY_ADMIN, ROLES.RECRUITER],
    params: (ctx) =>
      ctx.primaryCompanyId ? { id: ctx.primaryCompanyId } : null,
  },
  {
    label: "Admin",
    to: ROUTES.ADMIN,
    icon: ShieldCheck,
    roles: [ROLES.ADMIN],
  },
  {
    label: "Profile",
    to: ROUTES.PROFILE,
    icon: User,
    roles: [ROLES.ADMIN, ROLES.COMPANY_ADMIN, ROLES.RECRUITER, ROLES.CANDIDATE],
  },
];

export { resolvePath };

export const PUBLIC_NAV_ITEMS: Omit<NavItem, "roles">[] = [
  {
    label: "Browse Jobs",
    to: ROUTES.JOBS,
    icon: Briefcase,
  },
];
