export function formatCompanySize(size?: string | null) {
  if (!size) return "Not specified";
  return `${size} employees`;
}

export function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
