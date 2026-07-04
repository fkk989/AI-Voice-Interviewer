import type { User } from "./user";

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T> {
  pagination: Pagination;
}

export interface MessageResponse {
  message: string;
}

export interface AuthData {
  accessToken: string;
  user: User;
}

export interface GuestAuthData {
  accessToken: string;
  guest: User;
}

export interface ApiError {
  success: false;
  code: string;
  message: string;
  errors?: { field: string; message: string }[];
}

