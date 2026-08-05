export type UserRole = "CUSTOMER" | "ADMIN" | "SUPER_ADMIN";
export type UserStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

export interface CurrentUserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  phoneNumber: string | null;
  phoneNumberVerified: boolean;
  identityConfigured: boolean;
  createdAt: string;
}
