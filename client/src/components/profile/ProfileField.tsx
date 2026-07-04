interface ProfileFieldProps {
  label: string;
  value: string | number;
}

export function ProfileField({ label, value }: ProfileFieldProps) {
  return (
    <div>
      <p className="text-xs text-white/40">{label}</p>
      <p className="mt-0.5 text-sm text-white">{value}</p>
    </div>
  );
}
