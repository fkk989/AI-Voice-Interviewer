import {
  Briefcase,
  CheckCircle,
  ClipboardList,
  FileCheck,
  Users,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { PageLoader } from "@/components/layout/PageLoader";
import { CompanyStatCard } from "@/components/company/CompanyStatCard";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useCompany, useCompanyStats } from "@/hooks/useCompany";
import { CompanySwitcher } from "@/components/company/CompanySwitcher";

export function CompanyDashboardPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: company, isPending: companyPending } = useCompany(id!);
  const { data: stats, isPending: statsPending } = useCompanyStats(id!);

  if (companyPending) return <PageLoader />;
  if (!company)
    return <p className="text-sm text-red-400">Company not found.</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">{company.name}</h1>
          <p className="mt-1 text-sm text-white/50">Company overview</p>
        </div>
        <div className="flex items-center gap-3">
          <CompanySwitcher routeTemplate={ROUTES.COMPANY_DETAIL} />
          <Button
            variant="secondary"
            onClick={() =>
              navigate(ROUTES.COMPANY_SETTINGS.replace(":id", company._id))
            }
          >
            Settings
          </Button>
        </div>
      </div>

      {statsPending ? (
        <PageLoader />
      ) : stats ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <CompanyStatCard
            label="Total jobs"
            value={stats.totalJobs}
            icon={Briefcase}
          />
          <CompanyStatCard
            label="Active jobs"
            value={stats.activeJobs}
            icon={CheckCircle}
          />
          <CompanyStatCard
            label="Recruiters"
            value={stats.totalRecruiters}
            icon={Users}
          />
          <CompanyStatCard
            label="Total interviews"
            value={stats.totalInterviews}
            icon={ClipboardList}
          />
          <CompanyStatCard
            label="Completed"
            value={stats.completedInterviews}
            icon={FileCheck}
          />
          <CompanyStatCard
            label="Evaluated"
            value={stats.evaluatedInterviews}
            icon={FileCheck}
          />
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button onClick={() => navigate(ROUTES.JOBS_MANAGE)}>
          Manage jobs
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            navigate(ROUTES.COMPANY_RECRUITERS.replace(":id", company._id))
          }
        >
          Recruiters
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            navigate(ROUTES.COMPANY_CANDIDATES.replace(":id", company._id))
          }
        >
          Candidates
        </Button>
      </div>
    </div>
  );
}
