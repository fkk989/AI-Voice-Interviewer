import { Action, Role } from "@shared/constants";

// ── Permission Types ──────────────────────────────────────────────────────────

type ProfilePermissions = {
  updatableFields: readonly string[];
};

type ActionPermissions = {
  actions: readonly Action[];
};

type RolePermissions = {
  profile: ProfilePermissions;
  company: ActionPermissions;
  job: ActionPermissions;
  candidate: ActionPermissions;
  interview: ActionPermissions;
};

// ── Config ────────────────────────────────────────────────────────────────────

export const permissions = {
  [Role.ADMIN]: {
    profile: { updatableFields: ["name"] as const },
    company: {
      actions: ["create", "read", "update", "delete", "invite"] as const,
    },
    job: { actions: ["create", "read", "update", "delete"] as const },
    candidate: { actions: ["read", "delete"] as const },
    interview: { actions: ["read", "cancel", "delete"] as const },
  },

  [Role.COMPANY_ADMIN]: {
    profile: { updatableFields: ["name", "company"] as const },
    company: {
      actions: ["create", "read", "update", "delete", "invite"] as const,
    },
    job: { actions: ["create", "read", "update", "delete"] as const },
    candidate: { actions: ["read"] as const },
    interview: { actions: ["read", "cancel"] as const },
  },

  [Role.RECRUITER]: {
    profile: { updatableFields: ["name", "company"] as const },
    company: { actions: ["read"] as const },
    job: { actions: ["create", "read", "update"] as const },
    candidate: { actions: ["read"] as const },
    interview: { actions: ["read", "cancel"] as const },
  },

  [Role.CANDIDATE]: {
    profile: { updatableFields: ["name", "resumeUrl"] as const },
    company: { actions: [] as const },
    job: { actions: ["read"] as const },
    candidate: { actions: [] as const },
    interview: { actions: ["create", "read"] as const },
  },

  [Role.GUEST]: {
    profile: { updatableFields: [] as const },
    company: { actions: [] as const },
    job: { actions: ["read"] as const },
    candidate: { actions: [] as const },
    interview: { actions: ["create", "read"] as const },
  },
} satisfies Record<Role, RolePermissions>;

// ── Derived Types ─────────────────────────────────────────────────────────────

export type Resource = keyof RolePermissions;

// ── Helper ────────────────────────────────────────────────────────────────────

export function can(role: Role, resource: Resource, action: Action): boolean {
  const resourcePermissions = permissions[role][resource];
  if ("actions" in resourcePermissions) {
    return (resourcePermissions.actions as readonly string[]).includes(action);
  }
  return false;
}
