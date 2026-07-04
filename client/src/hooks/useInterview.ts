import { useMutation, useQuery } from "@tanstack/react-query";
import { interviewApi, type MySessionsFilters } from "@/api/interview";
import type { InterviewSessionStatus } from "@/types/interview";
import { getErrorMessage } from "@/lib/error";
import { toast } from "sonner";

export function useMyInterviews(filters: MySessionsFilters) {
  return useQuery({
    queryKey: ["my-interviews", filters],
    queryFn: () => interviewApi.mySessions(filters),
    select: (res) => ({
      sessions: res.data.data.sessions,
      pagination: res.data.pagination,
    }),
  });
}

export function useCandidateInterviews(
  candidateId?: string,
  params?: { page?: number; limit?: number; status?: InterviewSessionStatus },
) {
  return useQuery({
    queryKey: ["candidate-interviews", candidateId, params],
    queryFn: () => interviewApi.candidateInterviews(candidateId!, params),
    select: (res) => res.data,
    enabled: !!candidateId,
  });
}

export function useInterviewResults(sessionId: string) {
  return useQuery({
    queryKey: ["interview-results", sessionId],
    queryFn: () => interviewApi.getResults(sessionId),
    select: (res) => res.data.data,
    enabled: !!sessionId,
    refetchInterval: (query) =>
      query.state?.data?.data?.data?.status === "PENDING" ? 3000 : false,
  });
}

export function useStartInterview() {
  return useMutation({
    mutationFn: (jobId: string) => interviewApi.start(jobId),
    onError: (error) => toast.error(getErrorMessage(error)),
  })
}

export function useInterviewSession(sessionId: string) {
  return useQuery({
    queryKey: ['interview-session', sessionId],
    queryFn: () => interviewApi.getSession(sessionId),
    select: (res) => res.data.data.session,
    enabled: !!sessionId,
  })
}