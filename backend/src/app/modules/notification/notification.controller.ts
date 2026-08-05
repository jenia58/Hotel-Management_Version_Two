import type { RequestHandler } from "express";
import status from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { NotificationService } from "./notification.service";
import { NotificationValidation } from "./notification.validation";

const getEmailLogs: RequestHandler = catchAsync(async (req, res) => {
  const parsed = NotificationValidation.emailLogListSchema.parse({
    query: req.query,
  });

  const data = await NotificationService.getEmailLogs(parsed.query);

  res.status(status.OK).json({
    success: true,
    message: "Email logs retrieved successfully",
    ...data,
  });
});

const retryEmail: RequestHandler = catchAsync(async (req, res) => {
  const parsed = NotificationValidation.retryEmailSchema.parse({
    params: req.params,
    body: req.body,
  });

  const data = await NotificationService.retryEmail(parsed.params.id);

  res.status(status.OK).json({
    success: true,
    message: "Email retry triggered successfully",
    data,
  });
});

export const NotificationController = {
  getEmailLogs,
  retryEmail,
};
