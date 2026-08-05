import status from "http-status";
import { getNidEnv } from "../../config/integration-env";
import { prisma } from "../../config/prisma";
import AppError from "../../errors/AppError";
import {
  identityUpdateFailedError,
  nidAlreadyUsedError,
  nidChangeNotAllowedError,
} from "./identity.error";
import type { UpdateIdentityInput } from "./identity.interface";
import {
  createNidFingerprint,
  encryptNid,
  isNidFingerprintConflict,
  resolveNidCryptoConfig,
} from "./identity.utils";

const updateIdentity = async (userId: string, input: UpdateIdentityInput) => {
  let cryptoConfig;
  try {
    cryptoConfig = resolveNidCryptoConfig(getNidEnv());
  } catch {
    throw identityUpdateFailedError();
  }

  const fingerprint = createNidFingerprint(input.nidNumber, cryptoConfig.fingerprintSecret);
  const currentUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { nidFingerprint: true },
  });
  if (!currentUser) throw new AppError(status.UNAUTHORIZED, "Session is no longer valid");
  if (currentUser.nidFingerprint && currentUser.nidFingerprint !== fingerprint) {
    throw nidChangeNotAllowedError();
  }

  const existingOwner = await prisma.user.findUnique({
    where: { nidFingerprint: fingerprint },
    select: { id: true },
  });
  if (existingOwner && existingOwner.id !== userId) throw nidAlreadyUsedError();

  const encryptedNid = encryptNid(input.nidNumber, userId, cryptoConfig.encryptionKey);
  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        nidHolderName: input.nidHolderName,
        nidNumberEncrypted: encryptedNid,
        nidFingerprint: fingerprint,
      },
    });
  } catch (error) {
    if (isNidFingerprintConflict(error)) throw nidAlreadyUsedError();
    throw error;
  }
  return { identityConfigured: true as const };
};

const bypassVerification = async (userId: string) => {
  const timestamp = Date.now();
  await prisma.user.update({
    where: { id: userId },
    data: {
      phoneNumberVerified: true,
      phoneNumber: `+8801933268${timestamp.toString().slice(-4)}`,
      nidHolderName: "TEST USER (BYPASSED)",
      nidNumberEncrypted: "TEST_BYPASS_ENCRYPTED",
      nidFingerprint: `TEST_BYPASS_${userId}_${timestamp}`,
    },
  });
  return { identityConfigured: true as const, message: "Verification bypassed for testing" };
};

export const IdentityService = { updateIdentity, bypassVerification };
