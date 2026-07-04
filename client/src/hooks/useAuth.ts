// src/hooks/useAuth.ts
import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { authApi } from "@/api/auth";
import { ROUTES } from "@/constants/routes";
import { useAuthStore } from "@/stores/auth.store";
import type {
  LoginInput,
  SignupCandidateInput,
  SignupCompanyInput,
} from "@/lib/validations/auth.schema";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/error";

export function useSignin() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: LoginInput) => authApi.signin(data.email, data.password),
    onSuccess: (res) => {
      const data = res.data.data;
      setAuth(data.accessToken, data.user);
      navigate(ROUTES.DASHBOARD);
    },
  });
}

export function useSignupCandidate() {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (data: SignupCandidateInput) => authApi.signupCandidate(data),
    onSuccess: () => navigate(ROUTES.LOGIN, { state: { justSignedUp: true } }),
  });
}

export function useSignupCompany() {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (data: SignupCompanyInput) => authApi.signupCompany(data),
    onSuccess: () => navigate(ROUTES.LOGIN, { state: { justSignedUp: true } }),
  });
}

export function useSignout() {
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: () => authApi.signout(),
    onSettled: () => {
      clearAuth();
      navigate(ROUTES.HOME);
    },
  });
}

export function useVerifyInvite(token: string) {
  return useQuery({
    queryKey: ["invite-verify", token],
    queryFn: () => authApi.verifyInvite(token),
    select: (res) => res.data.data,
    enabled: !!token,
    retry: false,
  });
}

export function useAcceptInvite() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: { token: string; name?: string; password?: string }) =>
      authApi.acceptInvite(data),
    onSuccess: (res) => {
      const { accessToken, user } = res.data.data;
      setAuth(accessToken, user);
      toast.success("Invite accepted — welcome aboard!");
      navigate(ROUTES.DASHBOARD);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
