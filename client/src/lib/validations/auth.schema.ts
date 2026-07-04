import { z } from 'zod'

export const loginSchema = z.object({
  email: z.email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})
export type LoginInput = z.infer<typeof loginSchema>

export const signupCandidateSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})
export type SignupCandidateInput = z.infer<typeof signupCandidateSchema>

export const signupCompanySchema = signupCandidateSchema.extend({
  company: z.string().min(2, 'Company name must be at least 2 characters'),
})
export type SignupCompanyInput = z.infer<typeof signupCompanySchema>

export const acceptInviteSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  password: z.string().min(8, 'Password must be at least 8 characters').optional(),
})
export type AcceptInviteInput = z.infer<typeof acceptInviteSchema>