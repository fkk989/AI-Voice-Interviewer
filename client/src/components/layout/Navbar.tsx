// src/components/layout/Navbar.tsx
import { Menu } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useSignout } from "@/hooks/useAuth";
import { useAuthStore } from "@/stores/auth.store";

interface NavbarProps {
  onMenuClick?: () => void;
}

export function Navbar({ onMenuClick }: NavbarProps) {
  const { isAuthenticated, user } = useAuthStore();
  const signout = useSignout();

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-white/10 bg-[#06050d]/80 px-4 backdrop-blur md:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-md p-1.5 hover:bg-white/5 md:hidden"
          aria-label="Toggle menu"
        >
          <Menu className="h-5 w-5 text-white/70" />
        </button>

        <Link
          to={isAuthenticated ? ROUTES.DASHBOARD : ROUTES.HOME}
          className="text-sm font-semibold tracking-tight text-white"
        >
          AI Voice Interviewer
        </Link>
      </div>

      <div className="flex items-center gap-3">
        {isAuthenticated ? (
          <>
            <span className="hidden text-sm text-white/50 sm:inline">
              {user?.email}
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => signout.mutate()}
              disabled={signout.isPending}
            >
              Sign out
            </Button>
          </>
        ) : (
          <>
            <Button asChild variant="ghost" size="sm">
              <Link to={ROUTES.LOGIN}>Sign in</Link>
            </Button>
            <Button asChild size="sm">
              <Link to={ROUTES.SIGNUP_CANDIDATE}>Get started</Link>
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
