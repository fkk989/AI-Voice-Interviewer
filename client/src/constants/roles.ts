export const ROLES = {
  ADMIN: 'admin',
  COMPANY_ADMIN: 'company_admin',
  RECRUITER: 'recruiter',
  CANDIDATE: 'candidate',
  GUEST: 'guest',
} as const

export type Role = (typeof ROLES)[keyof typeof ROLES]
