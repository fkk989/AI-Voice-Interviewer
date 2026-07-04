import type { User } from "@/types/user";
import { apiClient } from "./client";
import type {
  ApiResponse,
  AuthData,
  GuestAuthData,
  MessageResponse,
} from "@/types/api";

export const authApi = {
  signin: (email: string, password: string) =>
    apiClient.post<ApiResponse<AuthData>>("/api/auth/signin", {
      email,
      password,
    }),

  signout: () =>
    apiClient.post<ApiResponse<MessageResponse>>("/api/auth/signout"),

  refresh: () => apiClient.post<ApiResponse<AuthData>>("/api/auth/refresh"),

  signupCandidate: (data: { name: string; email: string; password: string }) =>
    apiClient.post<ApiResponse<User>>("/api/auth/signup/candidate", data),

  signupCompany: (data: {
    name: string;
    email: string;
    password: string;
    company: string;
  }) => apiClient.post<ApiResponse<User>>("/api/auth/signup/company", data),

  verifyEmail: (token: string) =>
    apiClient.get<ApiResponse<MessageResponse>>("/api/auth/verify-email", {
      params: { token },
    }),

  resendVerification: (email: string) =>
    apiClient.post<ApiResponse<MessageResponse>>(
      "/api/auth/resend-verification",
      {
        email,
      },
    ),

  verifyGuest: (token: string) =>
    apiClient.get<ApiResponse<GuestAuthData>>(`/api/guest/verify/${token}`),

  verifyInvite: (token: string) =>
    apiClient.get<ApiResponse<{ email: string; companyName: string }>>(
      `/api/auth/invite/verify/${token}`,
    ),

  acceptInvite: (data: { token: string; name?: string; password?: string }) =>
    apiClient.post<ApiResponse<{ accessToken: string; user: User }>>(
      "/api/auth/invite/accept",
      data,
    ),
};
