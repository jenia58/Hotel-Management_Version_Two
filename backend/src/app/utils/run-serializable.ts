import { randomInt } from "node:crypto";
import { Prisma } from "../../generated/prisma/client";

export const runSerializable = async <T>(
  operation: () => Promise<T>,
  maxAttempts: number = 3,
): Promise<T> => {
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1) {
    throw new Error("maxAttempts must be a positive integer");
  }

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      const isRetryable =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034";
      if (!isRetryable || attempt === maxAttempts) throw error;
      const delayMs = attempt * 25 + randomInt(0, 30);
      await new Promise<void>((resolve) => setTimeout(resolve, delayMs));
    }
  }
  // Unreachable — loop always throws before here
  throw new Error("Serializable transaction retry exhausted");
};
