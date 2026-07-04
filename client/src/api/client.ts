import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

import { env } from "@/config/env";
import { useAuthStore } from "@/stores/auth.store";
import type { ApiResponse, AuthData } from "@/types/api";

interface RetryRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const apiClient = axios.create({
  baseURL: env.apiUrl,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;

  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string> {
  const response =
    await apiClient.post<ApiResponse<AuthData>>("/api/auth/refresh");

  const { accessToken, user } = response.data.data;

  useAuthStore.getState().setAuth(accessToken, user);

  return accessToken;
}

apiClient.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const original = error.config as RetryRequestConfig | undefined;

    const errorCode = (error.response?.data as { code?: string } | undefined)
      ?.code;

    if (
      !original ||
      original._retry ||
      original.url === "/api/auth/refresh" ||
      error.response?.status !== 401 ||
      errorCode !== "TOKEN_EXPIRED"
    ) {
      return Promise.reject(error);
    }

    original._retry = true;

    if (!refreshPromise) {
      refreshPromise = refreshAccessToken()
        .catch(() => {
          useAuthStore.getState().clearAuth();
          return null;
        })
        .finally(() => {
          refreshPromise = null;
        });
    }

    const newToken = await refreshPromise;

    if (!newToken) {
      return Promise.reject(error);
    }

    original.headers.set("Authorization", `Bearer ${newToken}`);

    return apiClient(original);
  },
);
