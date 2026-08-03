import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { Prisma } from "../../../generated/prisma/client";
import { OTP_HASH_VERSION } from "./phone-otp.constant";

export const generateOtpCode = (): string =>
  randomInt(0, 1_000_000).toString().padStart(6, "0");

export const hashOtpCode = (input: {
  userId: string;
  phoneNumber: string;
  code: string;
  secret: string;
}): string =>
  createHmac("sha256", input.secret)
    .update([OTP_HASH_VERSION, input.userId, input.phoneNumber, input.code].join(":"))
    .digest("hex");

export const verifyOtpHash = (expectedHex: string, actualHex: string): boolean => {
  const expected = Buffer.from(expectedHex, "hex");
  const actual = Buffer.from(actualHex, "hex");
  return expected.length > 0 && expected.length === actual.length && timingSafeEqual(expected, actual);
};

export const isPhoneNumberUniqueConflict = (error: unknown): boolean => {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") {
    return false;
  }
  const target = error.meta?.target;
  const targetText = Array.isArray(target) ? target.map(String).join(",") : String(target ?? "");
  return targetText.includes("phoneNumber") || targetText.includes("user_phoneNumber");
};

const MAX_SERIALIZABLE_ATTEMPTS = 3;

export const runSerializable = async <T>(operation: () => Promise<T>): Promise<T> => {
  for (let attempt = 1; attempt <= MAX_SERIALIZABLE_ATTEMPTS; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      const retryable =
        error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034";
      if (!retryable || attempt === MAX_SERIALIZABLE_ATTEMPTS) throw error;
      const delayMilliseconds = attempt * 25 + randomInt(0, 30);
      await new Promise<void>((resolve) => setTimeout(resolve, delayMilliseconds));
    }
  }
  throw new Error("Serializable transaction retry exhausted");
};
