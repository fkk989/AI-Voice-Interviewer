import { AppSelect } from "@/components/common/AppSelect";
import { DIFFICULTY_LEVELS, EXPERIENCE_LEVELS } from "@/constants/job";
import type { JobFilters as JobFiltersType } from "@/types/job";

interface JobFiltersProps {
  filters: JobFiltersType;
  onChange: (filters: JobFiltersType) => void;
}

export function JobFiltersBar({ filters, onChange }: JobFiltersProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:max-w-md">
      <AppSelect
        value={filters.difficulty ?? ""}
        onChange={(e) =>
          onChange({
            ...filters,
            difficulty: (e.target.value ||
              undefined) as JobFiltersType["difficulty"],
            page: 1,
          })
        }
      >
        <option value="">All difficulties</option>

        {DIFFICULTY_LEVELS.map((difficulty) => (
          <option key={difficulty} value={difficulty}>
            {difficulty[0].toUpperCase() + difficulty.slice(1)}
          </option>
        ))}
      </AppSelect>

      <AppSelect
        value={filters.experienceLevel ?? ""}
        onChange={(e) =>
          onChange({
            ...filters,
            experienceLevel: (e.target.value ||
              undefined) as JobFiltersType["experienceLevel"],
            page: 1,
          })
        }
      >
        <option value="">All experience levels</option>

        {EXPERIENCE_LEVELS.map((level) => (
          <option key={level} value={level}>
            {level[0].toUpperCase() + level.slice(1)}
          </option>
        ))}
      </AppSelect>
    </div>
  );
}
