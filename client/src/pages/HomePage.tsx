import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useSignout } from "@/hooks/useAuth";
import { useAuthStore } from "@/stores/auth.store";
import { Navbar } from "@/components/layout/Navbar";

export function HomePage() {
  const { isAuthenticated, user } = useAuthStore();
  const signout = useSignout();

  return (
    <div>
      {/* <Navbar /> */}
      <main className="flex min-h-svh flex-col items-center justify-center bg-[#06050d] px-4 text-center text-white">
        <h1 className="text-4xl font-semibold">AI Voice Interviewer</h1>
        <p className="mt-2 text-white/60">
          {isAuthenticated
            ? `Welcome back, ${user?.email}`
            : "Practice real interviews with an AI voice interviewer"}
        </p>

        <div className="mt-8 flex gap-4">
          {isAuthenticated ? (
            <>
              <Button
                variant="secondary"
                onClick={() => signout.mutate()}
                disabled={signout.isPending}
              >
                {signout.isPending ? "Signing out..." : "Sign out"}
              </Button>
              <Button asChild variant="secondary">
                <Link to={ROUTES.DASHBOARD}>Go to dashboard</Link>
              </Button>
            </>
          ) : (
            <>
              <Button asChild>
                <Link to={ROUTES.LOGIN}>Sign in</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link to={ROUTES.SIGNUP_CANDIDATE}>Get started</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link to={ROUTES.JOBS}>Explore Jobs</Link>
              </Button>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
