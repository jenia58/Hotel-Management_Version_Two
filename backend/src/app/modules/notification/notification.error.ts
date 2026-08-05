import status from "http-status";
import AppError from "../../errors/AppError";

export const emailLogNotFoundError = () =>
  new AppError(status.NOT_FOUND, "Email log not found.", "EMAIL_LOG_NOT_FOUND");

export const emailRetryExhaustedError = () =>
  new AppError(
    status.CONFLICT,
    "Email delivery attempts have been exhausted.",
    "EMAIL_RETRY_EXHAUSTED",
  );
