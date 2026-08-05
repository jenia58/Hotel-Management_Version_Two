import type { RequestHandler } from "express";
import status from "http-status";
import AppError from "../../errors/AppError";
import { catchAsync } from "../../utils/catchAsync";
import { IdentityService } from "./identity.service";
import { updateIdentitySchema } from "./identity.validation";

const updateIdentity: RequestHandler = catchAsync(async (req, res) => {
  if (!req.currentUser) throw new AppError(status.UNAUTHORIZED, "Authentication required");
  const data = await IdentityService.updateIdentity(
    req.currentUser.id,
    updateIdentitySchema.parse(req.body)
  );
  res.status(status.OK).json({
    success: true,
    message: "Identity information updated successfully",
    data,
  });
});

const bypassVerification: RequestHandler = catchAsync(async (req, res) => {
  if (!req.currentUser) throw new AppError(status.UNAUTHORIZED, "Authentication required");
  const data = await IdentityService.bypassVerification(req.currentUser.id);
  res.status(status.OK).json({
    success: true,
    message: "Identity and phone verification bypassed successfully for testing",
    data,
  });
});

export const IdentityController = { updateIdentity, bypassVerification };
