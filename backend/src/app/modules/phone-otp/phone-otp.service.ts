import { Prisma } from "../../../generated/prisma/client";
import { getPhoneOtpEnv } from "../../config/integration-env";
import { prisma } from "../../config/prisma";
import { PHONE_OTP_CONFIG } from "./phone-otp.constant";
import {
  otpAttemptsExceededError,
  otpExpiredError,
  otpInvalidError,
  otpNotFoundError,
  otpResendCooldownError,
  otpSendRateLimitedError,
  phoneAlreadyVerifiedError,
  phoneNumberAlreadyUsedError,
  smsDeliveryFailedError,
} from "./phone-otp.error";
import type { PhoneOtpDependencies, VerifyOtpResult } from "./phone-otp.interface";
import { createSmsProvider } from "./phone-otp.provider";
import type { SendOtpInput, VerifyOtpInput } from "./phone-otp.validation";
import {
  generateOtpCode,
  hashOtpCode,
  isPhoneNumberUniqueConflict,
  verifyOtpHash,
} from "./phone-otp.utils";
import { runSerializable } from "../../utils/run-serializable";


const addSeconds = (date: Date, seconds: number): Date =>
  new Date(date.getTime() + seconds * 1_000);

const createPhoneOtpDependencies = (): PhoneOtpDependencies => {
  const env = getPhoneOtpEnv();
  return { otpSecret: env.PHONE_OTP_SECRET, smsProvider: createSmsProvider() };
};

export const createPhoneOtpService = (dependencies: PhoneOtpDependencies) => {
  const sendOtp = async (userId: string, input: SendOtpInput) => {
    const code = generateOtpCode();
    const now = new Date();
    const oneHourAgo = addSeconds(now, -60 * 60);
    const otpHash = hashOtpCode({ userId, phoneNumber: input.phoneNumber, code, secret: dependencies.otpSecret });

    const challenge = await runSerializable(() =>
      prisma.$transaction(
        async (tx) => {
          const [user, owner, userSendCount, phoneSendCount, cooldownChallenge] = await Promise.all([
            tx.user.findUnique({ where: { id: userId }, select: { phoneNumber: true, phoneNumberVerified: true } }),
            tx.user.findFirst({ where: { phoneNumber: input.phoneNumber, id: { not: userId } }, select: { id: true } }),
            tx.phoneOtpChallenge.count({ where: { userId, createdAt: { gte: oneHourAgo } } }),
            tx.phoneOtpChallenge.count({ where: { phoneNumber: input.phoneNumber, createdAt: { gte: oneHourAgo } } }),
            tx.phoneOtpChallenge.findFirst({
              where: { userId, phoneNumber: input.phoneNumber, usedAt: null, resendAvailableAt: { gt: now } },
              orderBy: { createdAt: "desc" },
              select: { id: true },
            }),
          ]);

          if (!user) throw otpNotFoundError();
          if (user.phoneNumberVerified && user.phoneNumber === input.phoneNumber) throw phoneAlreadyVerifiedError();
          if (owner) throw phoneNumberAlreadyUsedError();
          if (
            userSendCount >= PHONE_OTP_CONFIG.maximumSendsPerUserPerHour ||
            phoneSendCount >= PHONE_OTP_CONFIG.maximumSendsPerPhonePerHour
          ) throw otpSendRateLimitedError();
          if (cooldownChallenge) throw otpResendCooldownError();

          await tx.phoneOtpChallenge.updateMany({
            where: { userId, usedAt: null },
            data: { usedAt: now },
          });
          return tx.phoneOtpChallenge.create({
            data: {
              userId,
              phoneNumber: input.phoneNumber,
              otpHash,
              expiresAt: addSeconds(now, PHONE_OTP_CONFIG.expiresInSeconds),
              resendAvailableAt: addSeconds(now, PHONE_OTP_CONFIG.resendCooldownSeconds),
              maxAttempts: PHONE_OTP_CONFIG.maximumAttempts,
            },
            select: { id: true, phoneNumber: true },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      )
    );

    try {
      await dependencies.smsProvider.sendOtp({
        phoneNumber: challenge.phoneNumber,
        code,
        expiresInSeconds: PHONE_OTP_CONFIG.expiresInSeconds,
      });
    } catch {
      await prisma.phoneOtpChallenge.updateMany({
        where: { id: challenge.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      throw smsDeliveryFailedError();
    }

    return {
      expiresInSeconds: PHONE_OTP_CONFIG.expiresInSeconds,
      resendCooldownSeconds: PHONE_OTP_CONFIG.resendCooldownSeconds,
    };
  };

  const verifyOtp = async (userId: string, input: VerifyOtpInput) => {
    try {
      const result = await runSerializable(() =>
        prisma.$transaction(
          async (tx): Promise<VerifyOtpResult> => {
            const now = new Date();
            const user = await tx.user.findUnique({
              where: { id: userId },
              select: { phoneNumber: true, phoneNumberVerified: true },
            });
            if (!user) throw otpNotFoundError();
            if (user.phoneNumberVerified && user.phoneNumber === input.phoneNumber) throw phoneAlreadyVerifiedError();

            const challenge = await tx.phoneOtpChallenge.findFirst({
              where: { userId, phoneNumber: input.phoneNumber, usedAt: null },
              orderBy: { createdAt: "desc" },
            });
            if (!challenge) throw otpNotFoundError();
            if (challenge.expiresAt <= now) throw otpExpiredError();
            if (challenge.attemptCount >= challenge.maxAttempts) return { outcome: "ATTEMPTS_EXCEEDED" };

            const actualHash = hashOtpCode({
              userId,
              phoneNumber: input.phoneNumber,
              code: input.code,
              secret: dependencies.otpSecret,
            });
            if (!verifyOtpHash(challenge.otpHash, actualHash)) {
              const updated = await tx.phoneOtpChallenge.updateMany({
                where: {
                  id: challenge.id,
                  usedAt: null,
                  expiresAt: { gt: now },
                  attemptCount: { lt: challenge.maxAttempts },
                },
                data: { attemptCount: { increment: 1 } },
              });
              if (updated.count !== 1 || challenge.attemptCount + 1 >= challenge.maxAttempts) {
                return { outcome: "ATTEMPTS_EXCEEDED" };
              }
              return { outcome: "INVALID" };
            }

            const claimed = await tx.phoneOtpChallenge.updateMany({
              where: {
                id: challenge.id,
                userId,
                phoneNumber: input.phoneNumber,
                usedAt: null,
                expiresAt: { gt: now },
                attemptCount: { lt: challenge.maxAttempts },
              },
              data: { usedAt: now },
            });
            if (claimed.count !== 1) return { outcome: "ATTEMPTS_EXCEEDED" };

            await tx.user.update({
              where: { id: userId },
              data: { phoneNumber: input.phoneNumber, phoneNumberVerified: true },
            });
            await tx.phoneOtpChallenge.updateMany({
              where: { userId, usedAt: null },
              data: { usedAt: now },
            });
            return { outcome: "VERIFIED", phoneNumber: input.phoneNumber };
          },
          { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
        )
      );

      if (result.outcome === "INVALID") throw otpInvalidError();
      if (result.outcome === "ATTEMPTS_EXCEEDED") throw otpAttemptsExceededError();
      return { phoneNumber: result.phoneNumber, phoneNumberVerified: true as const };
    } catch (error) {
      if (isPhoneNumberUniqueConflict(error)) throw phoneNumberAlreadyUsedError();
      throw error;
    }
  };

  return { sendOtp, verifyOtp };
};

export const getPhoneOtpService = () => createPhoneOtpService(createPhoneOtpDependencies());
