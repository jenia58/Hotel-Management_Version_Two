import status from "http-status";
import AppError from "../../errors/AppError";

export const nidAlreadyUsedError = () =>
  new AppError(status.CONFLICT, "This NID is already in use", "NID_ALREADY_USED");

export const nidChangeNotAllowedError = () =>
  new AppError(
    status.CONFLICT,
    "Changing an existing NID requires administrative review",
    "NID_CHANGE_NOT_ALLOWED"
  );

export const identityUpdateFailedError = () =>
  new AppError(
    status.INTERNAL_SERVER_ERROR,
    "Identity information could not be updated",
    "IDENTITY_UPDATE_FAILED"
  );
