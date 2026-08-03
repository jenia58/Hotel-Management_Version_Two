import status from "http-status";
import { prisma } from "../../config/prisma";
import AppError from "../../errors/AppError";
import type { CurrentUserProfile } from "./user.interface";

const getCurrentUser = async (currentUserId: string): Promise<CurrentUserProfile> => {
  const user = await prisma.user.findUnique({
    where: { id: currentUserId },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      image: true,
      role: true,
      status: true,
      phoneNumber: true,
      phoneNumberVerified: true,
      nidHolderName: true,
      nidNumberEncrypted: true,
      nidFingerprint: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new AppError(status.UNAUTHORIZED, "Session is no longer valid");
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    image: user.image,
    role: user.role,
    status: user.status,
    phoneNumber: user.phoneNumber,
    phoneNumberVerified: user.phoneNumberVerified,
    identityConfigured: Boolean(
      user.nidHolderName && user.nidNumberEncrypted && user.nidFingerprint
    ),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

export const UserService = { getCurrentUser };
