export const EXPERIENCE_LEVELS = [
  "INTERN",
  "TRAINEE",
  "JUNIOR",
  "MID",
  "SENIOR",
  "STAFF",
  "SENIOR_STAFF",
  "PRINCIPAL",
  "DISTINGUISHED",
  "FELLOW",
  "LEAD",
  "TEAM_LEAD",
  "TECH_LEAD",
  "ENGINEERING_MANAGER",
  "SENIOR_ENGINEERING_MANAGER",
  "DIRECTOR",
  "SENIOR_DIRECTOR",
  "VP_ENGINEERING",
  "CTO",
] as const;

export const DIFFICULTY_LEVELS = ["easy", "medium", "hard"] as const;
export type JobDifficulty = (typeof DIFFICULTY_LEVELS)[number];
export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];
