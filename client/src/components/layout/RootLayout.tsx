import { Outlet } from "react-router-dom";
import { Toaster } from "sonner";

export function RootLayout() {
  return (
    <div className="min-h-svh">
      <Outlet />
      <Toaster theme="dark" position="top-right" richColors />
    </div>
  );
}
