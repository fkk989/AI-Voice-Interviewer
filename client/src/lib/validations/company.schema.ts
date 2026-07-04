import { z } from "zod";

export const companySchema = z.object({
  name: z.string().min(2, "Company name must be at least 2 characters"),
  website: z.string().url("Invalid URL").optional().or(z.literal("")),
  industry: z.string().optional(),
  size: z.enum(["1-10", "11-50", "51-200", "201-500", "501+"]).optional(),
});
export type CompanyInput = z.infer<typeof companySchema>;

export const inviteRecruiterSchema = z.object({
  email: z.string().email("Invalid email address"),
});
export type InviteRecruiterInput = z.infer<typeof inviteRecruiterSchema>;
