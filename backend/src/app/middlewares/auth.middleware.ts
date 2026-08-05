import { fromNodeHeaders } from "better-auth/node";
import type { RequestHandler } from "express";
import status from "http-status";
import type { UserRole } from "../../generated/prisma/enums";
import { prisma } from "../config/prisma";
import {
  activeAccountRequiredError,
  authenticationRequiredError,
  identityConfigurationRequiredError,
  insufficientPermissionsError,
  phoneVerificationRequiredError,
} from "../errors/auth.error";
import { auth } from "../lib/auth";
import { catchAsync } from "../utils/catchAsync";

export const requireAuth: RequestHandler = catchAsync(async (req, _res, next) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session?.user?.id) {
    throw authenticationRequiredError();
  }

  const currentUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      role: true,
      status: true,
      phoneNumberVerified: true,
      nidHolderName: true,
      nidNumberEncrypted: true,
      nidFingerprint: true,
    },
  });

  if (!currentUser) {
    throw authenticationRequiredError();
  }

  req.authSession = session;
  req.currentUser = {
    id: currentUser.id,
    role: currentUser.role,
    status: currentUser.status,
    phoneNumberVerified: currentUser.phoneNumberVerified,
    identityConfigured: Boolean(
      currentUser.nidHolderName &&
        currentUser.nidNumberEncrypted &&
        currentUser.nidFingerprint,
    ),
  };
  next();
});

export const requireActiveUser: RequestHandler = (req, _res, next) => {
  if (!req.currentUser) {
    return next(authenticationRequiredError());
  }
  if (req.currentUser.status !== "ACTIVE") {
    return next(activeAccountRequiredError());
  }
  next();
};

export const requireRole = (...allowedRoles: UserRole[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.currentUser) {
      return next(authenticationRequiredError());
    }
    if (!allowedRoles.includes(req.currentUser.role)) {
      return next(insufficientPermissionsError());
    }
    next();
  };

export const requirePhoneVerified: RequestHandler = (req, _res, next) => {
  if (!req.currentUser) {
    return next(authenticationRequiredError());
  }
  if (!req.currentUser.phoneNumberVerified) {
    return next(phoneVerificationRequiredError());
  }
  next();
};

export const requireIdentityConfigured: RequestHandler = (req, _res, next) => {
  if (!req.currentUser) {
    return next(authenticationRequiredError());
  }
  if (!req.currentUser.identityConfigured) {
    return next(identityConfigurationRequiredError());
  }
  next();
};
