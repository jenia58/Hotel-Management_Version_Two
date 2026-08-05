import { Router } from "express";
import {
  requireActiveUser,
  requireAuth,
  requireRole,
} from "../../middlewares/auth.middleware";
import { NotificationController } from "./notification.controller";

const notificationRouter = Router();

// GET /api/v1/admin/email-logs
notificationRouter.get(
  "/",
  requireAuth,
  requireActiveUser,
  requireRole("ADMIN"),
  NotificationController.getEmailLogs,
);

// POST /api/v1/admin/email-logs/:id/retry
notificationRouter.post(
  "/:id/retry",
  requireAuth,
  requireActiveUser,
  requireRole("ADMIN"),
  NotificationController.retryEmail,
);

export default notificationRouter;
