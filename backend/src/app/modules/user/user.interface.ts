import type { UserRole, UserStatus } from "../../../generated/prisma/enums";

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
  createdAt: Date;
  updatedAt: Date;
}
