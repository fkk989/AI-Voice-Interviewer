import { Mail, Trash2 } from "lucide-react";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { PageLoader } from "@/components/layout/PageLoader";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FormField } from "@/components/auth/FormField";
import {
  useCompanyRecruiters,
  useInviteRecruiter,
  useRemoveRecruiter,
} from "@/hooks/useCompany";
import {
  inviteRecruiterSchema,
  type InviteRecruiterInput,
} from "@/lib/validations/company.schema";
import { AppPagination } from "@/components/common/AppPagination";
import { useParams } from "react-router-dom";
import { CompanySwitcher } from "@/components/company/CompanySwitcher";
import { ROUTES } from "@/constants/routes";

export function RecruitersPage() {
  const { id: companyId } = useParams<{ id: string }>();

  const [page, setPage] = useState(1);
  const { data, isPending } = useCompanyRecruiters(companyId, {
    page,
    limit: 10,
  });
  const inviteRecruiter = useInviteRecruiter(companyId);
  const removeRecruiter = useRemoveRecruiter(companyId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InviteRecruiterInput>({
    resolver: zodResolver(inviteRecruiterSchema),
  });

  const onInvite = async (formData: InviteRecruiterInput) => {
    await inviteRecruiter.mutateAsync(formData);
    reset();
  };

  const handleRemove = async (recruiterId: string, name: string) => {
    if (!confirm(`Remove ${name} from this company?`)) return;
    await removeRecruiter.mutateAsync(recruiterId);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Recruiters</h1>
          <p className="mt-1 text-sm text-white/50">
            Manage who can post jobs for your company
          </p>
        </div>
        <CompanySwitcher routeTemplate={ROUTES.COMPANY_RECRUITERS} />
      </div>

      <form
        onSubmit={handleSubmit(onInvite)}
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <FormField
            label="Invite by email"
            name="email"
            type="email"
            register={register}
            error={errors.email}
            placeholder="recruiter@example.com"
          />
        </div>
        <Button type="submit" disabled={inviteRecruiter.isPending}>
          <Mail className="mr-2 h-4 w-4" />
          {inviteRecruiter.isPending ? "Sending..." : "Send invite"}
        </Button>
      </form>

      {isPending ? (
        <PageLoader />
      ) : data && data.recruiters.length === 0 ? (
        <p className="text-sm text-white/50">No recruiters yet.</p>
      ) : (
        <>
          <div className="rounded-xl border border-white/10 bg-white/3">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="text-white/60">Name</TableHead>
                  <TableHead className="text-white/60">Email</TableHead>
                  <TableHead className="text-right text-white/60">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.recruiters.map((r) => (
                  <TableRow
                    key={r._id}
                    className="border-white/10 hover:bg-white/5"
                  >
                    <TableCell className="text-white">{r.name}</TableCell>
                    <TableCell className="text-white/60">{r.email}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="icon"
                        variant="ghost"
                        disabled={removeRecruiter.isPending}
                        onClick={() => handleRemove(r._id, r.name)}
                      >
                        <Trash2 className="h-4 w-4 text-red-400" />
                      </Button>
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
