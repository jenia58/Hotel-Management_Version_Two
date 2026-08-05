import { Router } from "express";
import {
  requireActiveUser,
  requireAuth,
  requireRole,
} from "../../middlewares/auth.middleware";
import { AdminUserController } from "./admin-user.controller";

const adminUserRouter = Router();

adminUserRouter.get(
  "/",
  requireAuth,
  requireActiveUser,
  requireRole("ADMIN"),
  AdminUserController.getUsers,
);

adminUserRouter.patch(
  "/:id",
  requireAuth,
  requireActiveUser,
  requireRole("ADMIN"),
  AdminUserController.updateUserRoleStatus,
);

export default adminUserRouter;
