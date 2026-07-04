import { apiClient } from "./client";
import type { ApiResponse, PaginatedResponse } from "@/types/api";
import type {
  CandidateInterviewsResponse,
  Evaluation,
  InterviewSessionDetail,
  InterviewSessionStatus,
  InterviewSessionWithJob,
} from "@/types/interview";

export interface MySessionsFilters {
  page?: number;
  limit?: number;
  status?: InterviewSessionStatus;
}

export const interviewApi = {
  mySessions: (params: MySessionsFilters) =>
    apiClient.get<PaginatedResponse<{ sessions: InterviewSessionWithJob[] }>>(
      "/api/interview/my",
      { params },
    ),

  candidateInterviews: (
    candidateId: string,
    params?: { page?: number; limit?: number; status?: InterviewSessionStatus },
  ) =>
    apiClient.get<PaginatedResponse<CandidateInterviewsResponse>>(
      `/api/interview/candidate/${candidateId}`,
      { params },
    ),

  getResults: (sessionId: string) =>
    apiClient.get<
      ApiResponse<{
        status: "PENDING" | "READY";
        session?: InterviewSessionStatus;
        evaluation?: Evaluation;
      }>
    >(`/api/interview/${sessionId}/results`),

  start: (jobId: string) =>
    apiClient.post<ApiResponse<{ sessionId: string }>>(
      `/api/interview/start/${jobId}`,
    ),
  getSession: (sessionId: string) =>
    apiClient.get<ApiResponse<{ session: InterviewSessionDetail }>>(
      `/api/interview/${sessionId}`,
    ),
};
