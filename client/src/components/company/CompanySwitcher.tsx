import { useNavigate, useParams } from "react-router-dom";
import { AppSelect } from "@/components/common/AppSelect";
import { useMyCompanies } from "@/hooks/useCompany";

interface CompanySwitcherProps {
  routeTemplate: string;
}

export function CompanySwitcher({ routeTemplate }: CompanySwitcherProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: companies, isPending } = useMyCompanies();

  if (isPending || !companies || companies.length <= 1) return null;

  return (
    <AppSelect
      value={id}
      onChange={(e) => navigate(routeTemplate.replace(":id", e.target.value))}
      placeholder="Select company"
      className="w-[220px]"
    >
      {companies.map((c) => (
        <option key={c._id} value={c._id}>
          {c.name}
        </option>
      ))}
    </AppSelect>
  );
}
