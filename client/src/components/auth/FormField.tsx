import {
  type FieldError,
  type RegisterOptions,
  type UseFormRegister,
} from "react-hook-form";
import { Input, type InputProps } from "@/components/ui/input";
import { Label } from "@/components/ui/Lable";
import { cn } from "@/lib/utils";

interface FormFieldProps extends InputProps {
  label: string;
  name: string;
  register: UseFormRegister<any>;
  registerOptions?: RegisterOptions;
  error?: FieldError;
}

export function FormField({
  label,
  name,
  register,
  registerOptions,
  error,
  className,
  ...props
}: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        {...register(name, registerOptions)}
        {...props}
        className={cn(
          error && "border-red-500 focus-visible:ring-red-500",
          className,
        )}
      />
      {error && <p className="text-xs text-red-400">{error.message}</p>}
    </div>
  );
}
