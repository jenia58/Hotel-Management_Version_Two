import type { RequestHandler } from "express";
import status from "http-status";
import AppError from "../../errors/AppError";
import { catchAsync } from "../../utils/catchAsync";
import { UserService } from "./user.service";

const getCurrentUser: RequestHandler = catchAsync(async (req, res) => {
  if (!req.currentUser) {
    throw new AppError(status.UNAUTHORIZED, "Authentication required");
  }

  const data = await UserService.getCurrentUser(req.currentUser.id);
  res.status(status.OK).json({
    success: true,
    message: "Current user retrieved successfully",
    data,
  });
});

export const UserController = { getCurrentUser };
