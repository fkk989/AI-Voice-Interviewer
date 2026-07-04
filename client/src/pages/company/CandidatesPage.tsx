import { useState } from "react";
import { PageLoader } from "@/components/layout/PageLoader";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCompanyCandidates } from "@/hooks/useCompany";
import { formatDate } from "@/lib/format";
import { AppPagination } from "@/components/common/AppPagination";
import { Link, useParams } from "react-router-dom";
import { CompanySwitcher } from "@/components/company/CompanySwitcher";
import { ROUTES } from "@/constants/routes";

const STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "outline" | "destructive"
> = {
  EVALUATED: "default",
  COMPLETED: "secondary",
  ONGOING: "secondary",
  PENDING: "outline",
  ABANDONED: "destructive",
  CANCELLED: "destructive",
  RESULTS_REQUESTED: "secondary",
};

export function CandidatesPage() {
  const { id: companyId } = useParams<{ id: string }>();

  const [page, setPage] = useState(1);
  const { data, isPending } = useCompanyCandidates(companyId as string, {
    page,
    limit: 10,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Candidates</h1>
          <p className="mt-1 text-sm text-white/50">
            Interview sessions across all your jobs
          </p>
        </div>
        <CompanySwitcher routeTemplate={ROUTES.COMPANY_CANDIDATES} />
      </div>

      {isPending ? (
        <PageLoader />
      ) : data && data.sessions.length === 0 ? (
        <p className="text-sm text-white/50">No interview sessions yet.</p>
      ) : (
        <>
          <div className="rounded-xl border border-white/10 bg-white/3">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="text-white/60">Session</TableHead>
                  <TableHead className="text-white/60">Status</TableHead>
                  <TableHead className="text-white/60">Questions</TableHead>
                  <TableHead className="text-white/60">Started</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.sessions.map((s) => (
                  <TableRow
                    key={s._id}
                    className="border-white/10 hover:bg-white/5"
                  >
                    <TableCell className="font-mono text-xs text-white/60">
                      <Link to={ROUTES.interviewResults(s._id)}>{s._id}</Link>
                    </TableCell>
                    <TableCell>
                      <Badge variant={STATUS_VARIANT[s.status] ?? "outline"}>
                        {s.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-white/60">
                      {s.questionCount}/{s.maxQuestions}
                    </TableCell>
                    <TableCell className="text-white/60">
                      {s.startedAt ? formatDate(s.startedAt) : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <AppPagination
            page={page}
            totalPages={data?.pagination.totalPages ?? 1}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
