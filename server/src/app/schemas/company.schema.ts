import { z } from "zod";

export const createCompanySchema = z.object({
  name: z.string().min(2).max(100),
  website: z.url().optional(),
  logo: z.url().optional(),
  industry: z.string().optional(),
  size: z.enum(["1-10", "11-50", "51-200", "201-500", "501+"]).optional(),
});

export const updateCompanySchema = createCompanySchema.partial();

export const inviteRecruiterSchema = z.object({
  email: z.email(),
});

export const companyParamsSchema = z.object({
  id: z.string().min(1),
});

export const companyRecruiterParamsSchema = z.object({
  id: z.string().min(1),
  rid: z.string().min(1),
});

export const companyCandidateParamsSchema = z.object({
  id: z.string().min(1),
  uid: z.string().min(1),
});

export const companyQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(10),
});

export type CreateCompanyInput = z.infer<typeof createCompanySchema>;
export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;
export type InviteRecruiterInput = z.infer<typeof inviteRecruiterSchema>;
export type CompanyQueryInput = z.infer<typeof companyQuerySchema>;
