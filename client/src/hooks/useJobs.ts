import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { jobApi } from "@/api/job";
import { getErrorMessage } from "@/lib/error";
import type { JobInput } from "@/lib/validations/job.schema";
import type { JobFilters } from "@/types/job";

export function useJobsList(filters: JobFilters) {
  return useQuery({
    queryKey: ["jobs", filters],
    queryFn: () => jobApi.list(filters),
    select: (res) => {
      return {
        jobs: res.data.data.jobs,
        pagination: res.data.pagination,
      };
    },
  });
}

export function useJob(id: string) {
  return useQuery({
    queryKey: ["job", id],
    queryFn: () => jobApi.get(id),
    select: (res) => res.data.data.job,
    enabled: !!id,
  });
}

export function useCreateJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: JobInput) => jobApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      toast.success("Job created");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateJob(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<JobInput>) => jobApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["job", id] });
      toast.success("Job updated");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useToggleJobActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => jobApi.toggleActive(id),
    onSuccess: (_res, id) => {
      queryClient.invalidateQueries({ queryKey: ["job", id] });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      toast.success("Job status updated");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => jobApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      toast.success("Job deleted");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
