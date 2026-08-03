export const PHONE_OTP_CONFIG = {
  length: 6,
  expiresInSeconds: 5 * 60,
  resendCooldownSeconds: 60,
  maximumAttempts: 5,
  maximumSendsPerUserPerHour: 5,
  maximumSendsPerPhonePerHour: 3,
} as const;

export const OTP_HASH_VERSION = "phone-verification:v1";
