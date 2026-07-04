// src/constants/permissions.ts
import { ROLES, type Role } from './roles'

export const ACTIONS = {
  CREATE: 'create',
  READ: 'read',
  UPDATE: 'update',
  DELETE: 'delete',
  INVITE: 'invite',
  CANCEL: 'cancel',
} as const
export type Action = (typeof ACTIONS)[keyof typeof ACTIONS]

type ProfilePermissions = { updatableFields: readonly string[] }
type ActionPermissions = { actions: readonly Action[] }

type RolePermissions = {
  profile: ProfilePermissions
  company: ActionPermissions
  job: ActionPermissions
  candidate: ActionPermissions
  interview: ActionPermissions
}

export const permissions = {
  [ROLES.ADMIN]: {
    profile: { updatableFields: ['name'] },
    company: { actions: ['create', 'read', 'update', 'delete', 'invite'] },
    job: { actions: ['create', 'read', 'update', 'delete'] },
    candidate: { actions: ['read', 'delete'] },
    interview: { actions: ['read', 'cancel', 'delete'] },
  },
  [ROLES.COMPANY_ADMIN]: {
    profile: { updatableFields: ['name', 'company'] },
    company: { actions: ['create', 'read', 'update', 'delete', 'invite'] },
    job: { actions: ['create', 'read', 'update', 'delete'] },
    candidate: { actions: ['read'] },
    interview: { actions: ['read', 'cancel'] },
  },
  [ROLES.RECRUITER]: {
    profile: { updatableFields: ['name', 'company'] },
    company: { actions: ['read'] },
    job: { actions: ['create', 'read', 'update'] },
    candidate: { actions: ['read'] },
    interview: { actions: ['read', 'cancel'] },
  },
  [ROLES.CANDIDATE]: {
    profile: { updatableFields: ['name', 'resumeUrl'] },
    company: { actions: [] },
    job: { actions: ['read'] },
    candidate: { actions: [] },
    interview: { actions: ['create', 'read'] },
  },
  [ROLES.GUEST]: {
    profile: { updatableFields: [] },
    company: { actions: [] },
    job: { actions: ['read'] },
    candidate: { actions: [] },
    interview: { actions: ['create', 'read'] },
  },
} satisfies Record<Role, RolePermissions>

export type Resource = keyof RolePermissions

export function can(role: Role, resource: Resource, action: Action): boolean {
  const resourcePermissions = permissions[role][resource]
  if ('actions' in resourcePermissions) {
    return (resourcePermissions.actions as readonly string[]).includes(action)
  }
  return false
}