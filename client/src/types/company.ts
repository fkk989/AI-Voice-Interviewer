export type CompanySize = "1-10" | "11-50" | "51-200" | "201-500" | "501+";

export interface Company {
  _id: string;
  name: string;
  slug: string;
  website?: string | null;
  logo?: string | null;
  industry?: string | null;
  size?: CompanySize | null;
  ownerId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyStats {
  totalJobs: number;
  activeJobs: number;
  totalRecruiters: number;
  totalInterviews: number;
  completedInterviews: number;
  evaluatedInterviews: number;
}
