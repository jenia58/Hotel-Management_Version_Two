import { z } from "zod";

const phoneNumber = z
  .string()
  .trim()
  .transform((val) => val.replace(/[\s\-\(\)]/g, ""))
  .pipe(z.string().regex(/^\+[1-9]\d{7,14}$/, "A valid E.164 phone number is required (e.g. +8801933268979)"));

export const sendOtpSchema = z.object({ phoneNumber }).strict();
export const verifyOtpSchema = z
  .object({ phoneNumber, code: z.string().regex(/^\d{6}$/, "A six-digit verification code is required") })
  .strict();

export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
