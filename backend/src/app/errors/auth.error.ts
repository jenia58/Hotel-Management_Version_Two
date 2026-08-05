import status from "http-status";
import AppError from "./AppError";

export const authenticationRequiredError = () =>
  new AppError(
    status.UNAUTHORIZED,
    "Authentication required",
    "AUTHENTICATION_REQUIRED",
  );

export const activeAccountRequiredError = () =>
  new AppError(
    status.FORBIDDEN,
    "An active account is required",
    "ACTIVE_ACCOUNT_REQUIRED",
  );

export const insufficientPermissionsError = () =>
  new AppError(
    status.FORBIDDEN,
    "You do not have permission to perform this action",
    "INSUFFICIENT_PERMISSIONS",
  );

export const phoneVerificationRequiredError = () =>
  new AppError(
    status.FORBIDDEN,
    "Phone verification is required",
    "PHONE_VERIFICATION_REQUIRED",
  );

export const identityConfigurationRequiredError = () =>
  new AppError(
    status.FORBIDDEN,
    "Identity configuration is required",
    "IDENTITY_CONFIGURATION_REQUIRED",
  );
