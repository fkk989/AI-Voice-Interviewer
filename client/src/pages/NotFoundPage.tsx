import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useAuthStore } from "@/stores/auth.store";
import { Link } from "react-router-dom";

export function NotFoundPage() {
  const { isAuthenticated } = useAuthStore();

  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-[#06050d] text-white">
      <h1 className="text-6xl font-bold">404</h1>
      <p className="mt-2 text-white/60">Page not found</p>
      <Button asChild>
        <Link to={isAuthenticated ? ROUTES.DASHBOARD : "/"}>
          {isAuthenticated ? "Go to Dashboard" : "Go Home"}
        </Link>
      </Button>
    </main>
  );
}
