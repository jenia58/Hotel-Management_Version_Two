import { Router } from "express";
import {
  requireActiveUser,
  requireAuth,
  requireRole,
} from "../../middlewares/auth.middleware";
import { AdminDashboardController } from "./admin-dashboard.controller";

const adminDashboardRouter = Router();

adminDashboardRouter.get(
  "/stats",
  requireAuth,
  requireActiveUser,
  requireRole("ADMIN"),
  AdminDashboardController.getDashboardStats,
);

export default adminDashboardRouter;
