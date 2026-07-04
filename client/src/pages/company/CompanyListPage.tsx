import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PageLoader } from "@/components/layout/PageLoader";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useMyCompanies } from "@/hooks/useCompany";

export function CompanyListPage() {
  const navigate = useNavigate();
  const { data: companies, isPending } = useMyCompanies();

  if (isPending) return <PageLoader />;

  if (!companies || companies.length === 0) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-xl font-semibold text-white">No companies yet</h1>
        <p className="mt-2 text-sm text-white/50">
          Create a company to start posting jobs and managing recruiters.
        </p>
        <Button
          className="mt-6"
          onClick={() => navigate(ROUTES.COMPANY_CREATE)}
        >
          Create company
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Your companies</h1>
          <p className="mt-1 text-sm text-white/50">{companies.length} total</p>
        </div>
        <Button onClick={() => navigate(ROUTES.COMPANY_CREATE)}>
          <Plus className="mr-2 h-4 w-4" /> Create company
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {companies.map((c) => (
          <button
            key={c._id}
            onClick={() =>
              navigate(ROUTES.COMPANY_DETAIL.replace(":id", c._id))
            }
            className="rounded-xl border border-white/10 bg-white/3 p-4 text-left transition-colors hover:border-violet-500/40 hover:bg-white/[0.05]"
          >
            <p className="font-medium text-white">{c.name}</p>
            <p className="mt-1 text-sm text-white/50">
              {c.industry || "No industry set"}
            </p>
            {!c.isActive && (
              <span className="mt-2 inline-block rounded-full bg-white/10 px-2 py-0.5 text-xs text-white/50">
                Inactive
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
