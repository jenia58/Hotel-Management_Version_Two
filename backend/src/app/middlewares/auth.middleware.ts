import { fromNodeHeaders } from "better-auth/node";
import type { RequestHandler } from "express";
import status from "http-status";
import type { UserRole } from "../../generated/prisma/enums";
import { prisma } from "../config/prisma";
import AppError from "../errors/AppError";
import { auth } from "../lib/auth";
import { catchAsync } from "../utils/catchAsync";

export const requireAuth: RequestHandler = catchAsync(async (req, _res, next) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session?.user?.id) {
    throw new AppError(status.UNAUTHORIZED, "Authentication required");
  }

  const currentUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, role: true, status: true, phoneNumberVerified: true },
  });

  if (!currentUser) {
    throw new AppError(status.UNAUTHORIZED, "Session is no longer valid");
  }

  req.authSession = session;
  req.currentUser = currentUser;
  next();
});

export const requireActiveUser: RequestHandler = (req, _res, next) => {
  if (!req.currentUser) {
    return next(new AppError(status.UNAUTHORIZED, "Authentication required"));
  }
  if (req.currentUser.status !== "ACTIVE") {
    return next(new AppError(status.FORBIDDEN, "Active account required"));
  }
  next();
};

export const requireRole = (...allowedRoles: UserRole[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.currentUser) {
      return next(new AppError(status.UNAUTHORIZED, "Authentication required"));
    }
    if (!allowedRoles.includes(req.currentUser.role)) {
      return next(new AppError(status.FORBIDDEN, "Insufficient permissions"));
    }
    next();
  };

export const requirePhoneVerified: RequestHandler = (req, _res, next) => {
  if (!req.currentUser) {
    return next(new AppError(status.UNAUTHORIZED, "Authentication required"));
  }
  if (!req.currentUser.phoneNumberVerified) {
    return next(
      new AppError(
        status.FORBIDDEN,
        "Phone verification is required",
        "PHONE_VERIFICATION_REQUIRED"
      )
    );
  }
  next();
};
