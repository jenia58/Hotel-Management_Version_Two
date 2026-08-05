export type UserRole = "USER" | "ADMIN";
export type UserStatus = "ACTIVE" | "SUSPENDED" | "BLOCKED";

export interface CurrentUserProfile {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  role: UserRole;
  status: UserStatus;
  phoneNumber: string | null;
  phoneNumberVerified: boolean;
  identityConfigured: boolean;
  createdAt: string;
  updatedAt: string;
}
