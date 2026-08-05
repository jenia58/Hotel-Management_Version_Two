import type { RequestHandler } from "express";
import status from "http-status";
import type { UserRole, UserStatus } from "../../../generated/prisma/enums";
import { catchAsync } from "../../utils/catchAsync";
import { AdminUserService } from "./admin-user.service";

const getUsers: RequestHandler = catchAsync(async (req, res) => {
  const page = req.query.page ? Number(req.query.page) : undefined;
  const limit = req.query.limit ? Number(req.query.limit) : undefined;
  const search = req.query.search ? String(req.query.search) : undefined;
  const role = req.query.role ? (req.query.role as UserRole) : undefined;
  const userStatus = req.query.status ? (req.query.status as UserStatus) : undefined;

  const result = await AdminUserService.getUsers({
    page,
    limit,
    search,
    role,
    status: userStatus,
  });

  res.status(status.OK).json({
    success: true,
    message: "Users fetched successfully",
    meta: result.meta,
    data: result.data,
  });
});

const updateUserRoleStatus: RequestHandler = catchAsync(async (req, res) => {
  const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { role, status: userStatus } = req.body;

  const data = await AdminUserService.updateUserRoleStatus(userId, {
    role,
    status: userStatus,
  });

  res.status(status.OK).json({
    success: true,
    message: "User updated successfully",
    data,
  });
});

export const AdminUserController = { getUsers, updateUserRoleStatus };
