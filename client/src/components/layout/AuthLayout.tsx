import { Outlet } from "react-router-dom";

export function AuthLayout() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-[#06050d] p-4">
      <div className="w-full max-w-md">
        <Outlet />
      </div>
    </div>
  );
}
