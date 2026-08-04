import type { UserRole, UserStatus } from "../../generated/prisma/enums";
import type { auth } from "../lib/auth";

declare global {
  namespace Express {
    interface Request {
      authSession?: typeof auth.$Infer.Session;
      currentUser?: {
        id: string;
        role: UserRole;
        status: UserStatus;
        phoneNumberVerified: boolean;
        identityConfigured: boolean;
      };
    }
  }
}

export {};
