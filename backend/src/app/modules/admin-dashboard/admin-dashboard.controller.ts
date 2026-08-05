import type { RequestHandler } from "express";
import status from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { AdminDashboardService } from "./admin-dashboard.service";

const getDashboardStats: RequestHandler = catchAsync(async (_req, res) => {
  const data = await AdminDashboardService.getDashboardStats();
  res.status(status.OK).json({
    success: true,
    message: "Dashboard statistics fetched successfully",
    data,
  });
});

export const AdminDashboardController = { getDashboardStats };
