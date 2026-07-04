import { AxiosError } from "axios";

export function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    return (
      (error.response?.data as { message?: string })?.message ??
      "Something went wrong"
    );
  }
  return "Something went wrong";
}
