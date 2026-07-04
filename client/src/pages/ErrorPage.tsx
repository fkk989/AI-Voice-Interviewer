import {
  isRouteErrorResponse,
  useNavigate,
  useRouteError,
} from "react-router-dom";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

export function ErrorPage() {
  const error = useRouteError();
  const navigate = useNavigate();

  let title = "Something went wrong";
  let message = "An unexpected error occurred. Please try again.";

  if (isRouteErrorResponse(error)) {
    title = `Error ${error.status}`;
    message = error.statusText || message;
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-[#06050d] px-4 text-center text-white">
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="mt-2 max-w-md text-white/60">{message}</p>
      <div className="mt-6 flex gap-3">
        <Button variant="secondary" onClick={() => navigate(0)}>
          Reload
        </Button>
        <Button onClick={() => navigate(ROUTES.HOME)}>Go home</Button>
      </div>
    </main>
  );
}
