import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { FormField } from "@/components/auth/FormField";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PageLoader } from "@/components/layout/PageLoader";
import { ROUTES } from "@/constants/routes";
import {
  useCompany,
  useCreateCompany,
  useUpdateCompany,
} from "@/hooks/useCompany";
import {
  companySchema,
  type CompanyInput,
} from "@/lib/validations/company.schema";
import { useEffect } from "react";

const SIZES = ["1-10", "11-50", "51-200", "201-500", "501+"] as const;

export function CompanyFormPage() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { data: company, isPending: companyPending } = useCompany(id ?? "");
  const createCompany = useCreateCompany();
  const updateCompany = useUpdateCompany(id ?? "");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CompanyInput>({ resolver: zodResolver(companySchema) });

  useEffect(() => {
    if (isEdit && company) {
      reset({
        name: company.name,
        website: company.website ?? "",
        industry: company.industry ?? "",
        size: company.size ?? undefined,
      });
    }
  }, [isEdit, company, reset]);

  if (isEdit && companyPending) return <PageLoader />;

  const onSubmit = async (data: CompanyInput) => {
    if (isEdit) {
      await updateCompany.mutateAsync(data);
      navigate(ROUTES.COMPANY_DETAIL.replace(":id", id!));
    } else {
      const res = await createCompany.mutateAsync(data);
      navigate(ROUTES.COMPANY_DETAIL.replace(":id", res.data.data.company._id));
    }
  };

  const isPending = createCompany.isPending || updateCompany.isPending;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">
          {isEdit ? "Company settings" : "Create company"}
        </h1>
        <p className="mt-1 text-sm text-white/50">
          {isEdit
            ? "Update your company details"
            : "Set up a new hiring workspace"}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          label="Company name"
          name="name"
          register={register}
          error={errors.name}
        />
        <FormField
          label="Website"
          name="website"
          register={register}
          error={errors.website}
          placeholder="https://example.com"
        />
        <FormField
          label="Industry"
          name="industry"
          register={register}
          error={errors.industry}
          placeholder="e.g. Software, Finance"
        />

        <div className="space-y-1.5">
          <Label htmlFor="size">Company size</Label>
          <select
            id="size"
            {...register("size")}
            className="flex h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <option value="">Select size</option>
            {SIZES.map((s) => (
              <option key={s} value={s}>
                {s} employees
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={isPending}>
            {isPending
              ? "Saving..."
              : isEdit
                ? "Save changes"
                : "Create company"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate(-1)}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
