import status from "http-status";
import AppError from "../../errors/AppError";

const otpError = (statusCode: number, message: string, code: string) =>
  new AppError(statusCode, message, code);

export const phoneAlreadyVerifiedError = () =>
  otpError(status.CONFLICT, "This phone number is already verified", "PHONE_ALREADY_VERIFIED");
export const phoneNumberAlreadyUsedError = () =>
  otpError(status.CONFLICT, "This phone number is already in use", "PHONE_NUMBER_ALREADY_USED");
export const otpResendCooldownError = () =>
  otpError(status.TOO_MANY_REQUESTS, "Please wait before requesting another code", "OTP_RESEND_COOLDOWN");
export const otpSendRateLimitedError = () =>
  otpError(status.TOO_MANY_REQUESTS, "The OTP send limit has been reached", "OTP_SEND_RATE_LIMITED");
export const otpNotFoundError = () =>
  otpError(status.BAD_REQUEST, "No verification code is available", "OTP_NOT_FOUND");
export const otpExpiredError = () =>
  otpError(status.BAD_REQUEST, "The verification code has expired", "OTP_EXPIRED");
export const otpInvalidError = () =>
  otpError(status.BAD_REQUEST, "The verification code is invalid", "OTP_INVALID");
export const otpAttemptsExceededError = () =>
  otpError(status.FORBIDDEN, "The verification attempt limit has been reached", "OTP_ATTEMPTS_EXCEEDED");
export const smsDeliveryFailedError = () =>
  otpError(status.SERVICE_UNAVAILABLE, "The verification message could not be delivered", "SMS_DELIVERY_FAILED");
