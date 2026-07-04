import type { Role } from "@/constants/roles";
import type { User } from "./user";

export interface AuthResponse {
  success: boolean;
  accessToken: string;
  user: User;
}
export interface GuestAuthResponse {
  success: boolean;
  data: {
    accessToken: string;
    guest: {
      id: string;
      name: string;
      email: string;
      role: Role;
    };
  };
}
