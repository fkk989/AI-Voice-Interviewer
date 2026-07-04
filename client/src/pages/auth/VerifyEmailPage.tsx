import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { authApi } from "@/api/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { ROUTES } from "@/constants/routes";
import { Spinner } from "@/components/ui/Spinner";

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const { isPending, isError, isSuccess } = useQuery({
    queryKey: ["verify-email", token],
    queryFn: () => authApi.verifyEmail(token as string),
    enabled: !!token,
    retry: false,
  });

  useEffect(() => {
    if (isSuccess) {
      const timer = setTimeout(() => {
        navigate(ROUTES.LOGIN, { replace: true });
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [isSuccess, navigate]);

  return (
    <AuthCard title="Verifying Email">
      <div className="w-full flex flex-col items-center gap-2.5">
        {!token && <p>Invalid verification link.</p>}

        {token && isPending && (
          <>
            <p>Verifying your email...</p>
            <Spinner />
          </>
        )}

        {isError && (
          <p>Verification failed. The link may be invalid or expired.</p>
        )}

        {isSuccess && (
          <>
            <p className="text-sm text-emerald-400">
              Your email has been verified. You can now login.
            </p>
            <p>Redirecting to login...</p>
            <Spinner />
          </>
        )}
      </div>
    </AuthCard>
  );
}
