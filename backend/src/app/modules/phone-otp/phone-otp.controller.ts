import type { RequestHandler } from "express";
import status from "http-status";
import AppError from "../../errors/AppError";
import { catchAsync } from "../../utils/catchAsync";
import { getPhoneOtpService } from "./phone-otp.service";
import { sendOtpSchema, verifyOtpSchema } from "./phone-otp.validation";

const authenticatedUserId = (req: Express.Request): string => {
  if (!req.currentUser) throw new AppError(status.UNAUTHORIZED, "Authentication required");
  return req.currentUser.id;
};

const sendOtp: RequestHandler = catchAsync(async (req, res) => {
  const data = await getPhoneOtpService().sendOtp(authenticatedUserId(req), sendOtpSchema.parse(req.body));
  res.status(status.OK).json({ success: true, message: "Verification code sent successfully", data });
});

const verifyOtp: RequestHandler = catchAsync(async (req, res) => {
  const data = await getPhoneOtpService().verifyOtp(authenticatedUserId(req), verifyOtpSchema.parse(req.body));
  res.status(status.OK).json({ success: true, message: "Phone number verified successfully", data });
});

export const PhoneOtpController = { sendOtp, verifyOtp };
