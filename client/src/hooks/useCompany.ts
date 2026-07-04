import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { companyApi } from "@/api/company";
import { getErrorMessage } from "@/lib/error";
import type {
  CompanyInput,
  InviteRecruiterInput,
} from "@/lib/validations/company.schema";

export function useMyCompanies() {
  return useQuery({
    queryKey: ["companies"],
    queryFn: () => companyApi.list(),
    select: (res) => res.data.data.companies,
  });
}

export function useCompany(id: string) {
  return useQuery({
    queryKey: ["company", id],
    queryFn: () => companyApi.get(id),
    select: (res) => res.data.data.company,
    enabled: !!id,
  });
}

export function useCompanyStats(id: string) {
  return useQuery({
    queryKey: ["company", id, "stats"],
    queryFn: () => companyApi.stats(id),
    select: (res) => res.data.data,
    enabled: !!id,
  });
}

export function useCreateCompany() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CompanyInput) => companyApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      toast.success("Company created");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateCompany(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<CompanyInput>) => companyApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["company", id] });
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      toast.success("Company updated");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useInviteRecruiter(companyId: string) {
  return useMutation({
    mutationFn: (data: InviteRecruiterInput) =>
      companyApi.invite(companyId, data),
    onSuccess: () => toast.success("Invite sent"),
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useCompanyRecruiters(
  companyId: string,
  params?: { page?: number; limit?: number },
) {
  return useQuery({
    queryKey: ["company", companyId, "recruiters", params],
    queryFn: () => companyApi.recruiters(companyId, params),
    select: (res) => ({
      recruiters: res.data.data.recruiters,
      pagination: res.data.pagination,
    }),
    enabled: !!companyId,
  });
}

export function useRemoveRecruiter(companyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (recruiterId: string) =>
      companyApi.removeRecruiter(companyId, recruiterId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["company", companyId, "recruiters"],
      });
      toast.success("Recruiter removed");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useCompanyCandidates(
  companyId: string,
  params?: { page?: number; limit?: number; status?: string },
) {
  return useQuery({
    queryKey: ["company", companyId, "candidates", params],
    queryFn: () => companyApi.candidates(companyId, params),
    select: (res) => ({
      sessions: res.data.data.sessions,
      pagination: res.data.pagination,
    }),
    enabled: !!companyId,
  });
}
