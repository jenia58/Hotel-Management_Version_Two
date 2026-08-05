import { z } from "zod";

const smtpEnvSchema = z.object({
  EMAIL_SENDER_SMTP_USER: z.string().min(1),
  EMAIL_SENDER_SMTP_PASS: z.string().min(1),
  EMAIL_SENDER_SMTP_HOST: z.string().min(1),
  EMAIL_SENDER_SMTP_PORT: z.coerce.number().int().min(1).max(65535),
  EMAIL_SENDER_SMTP_FROM: z.string().email(),
});

const googleEnvSchema = z.object({
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  GOOGLE_CALLBACK_URL: z.string().url(),
});

const stripeEnvSchema = z.object({
  STRIPE_SECRET_KEY: z
    .string()
    .trim()
    .regex(/^sk_(test|live)_/, "Invalid Stripe secret key"),

  STRIPE_WEBHOOK_SECRET: z
    .string()
    .trim()
    .regex(/^whsec_/, "Invalid Stripe webhook secret"),
});

const cloudinaryEnvSchema = z.object({
  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: z.string().min(1),
  TASK_ATTACHMENT_FOLDER: z.string().min(1),
  USER_PROFILE_FOLDER: z.string().min(1),
});

const superAdminEnvSchema = z.object({
  SUPER_ADMIN_NAME: z.string().min(1),
  SUPER_ADMIN_EMAIL: z.string().email(),
  SUPER_ADMIN_PASSWORD: z.string().min(8),
});

const phoneOtpEnvSchema = z
  .object({
    PHONE_OTP_SECRET: z.string().min(32),
    BETTER_AUTH_SECRET: z.string().min(32),
  })
  .superRefine((value, context) => {
    if (value.PHONE_OTP_SECRET === value.BETTER_AUTH_SECRET) {
      context.addIssue({
        code: "custom",
        path: ["PHONE_OTP_SECRET"],
        message: "PHONE_OTP_SECRET must differ from BETTER_AUTH_SECRET",
      });
    }
  });

const nidEnvSchema = z.object({
  NID_ENCRYPTION_KEY: z.string().min(1),
  NID_FINGERPRINT_SECRET: z.string().min(32),
});

const refundEnvSchema = z.object({
  REFUND_SERVICE_FEE: z
    .string()
    .trim()
    .regex(
      /^\d{1,10}(\.\d{1,2})?$/,
      "REFUND_SERVICE_FEE must be a valid non-negative amount",
    ),
});

export const getSmtpEnv = () => smtpEnvSchema.parse(process.env);
export const getGoogleEnv = () => googleEnvSchema.parse(process.env);
export const getStripeEnv = () => stripeEnvSchema.parse(process.env);
export const getCloudinaryEnv = () => cloudinaryEnvSchema.parse(process.env);
export const getSuperAdminEnv = () => superAdminEnvSchema.parse(process.env);
export const getPhoneOtpEnv = () => phoneOtpEnvSchema.parse(process.env);
const DEV_FALLBACK_NID_KEY = "k3v5vJ8+H9X3+y1Q/9mN4P7L2K0W8r6T4M2V0X8Z6Y0=";
const DEV_FALLBACK_FINGERPRINT_SECRET = "default_dev_nid_fingerprint_secret_key_32bytes_long";

export const getNidEnv = () => {
  const env = {
    NID_ENCRYPTION_KEY: process.env.NID_ENCRYPTION_KEY || DEV_FALLBACK_NID_KEY,
    NID_FINGERPRINT_SECRET: process.env.NID_FINGERPRINT_SECRET || DEV_FALLBACK_FINGERPRINT_SECRET,
  };
  return nidEnvSchema.parse(env);
};
export const getRefundEnv = () => refundEnvSchema.parse(process.env);
