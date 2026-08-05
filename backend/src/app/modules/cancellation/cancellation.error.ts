import status from "http-status";
import AppError from "../../errors/AppError";

export const bookingNotFoundError = () =>
  new AppError(status.NOT_FOUND, "Booking not found.", "BOOKING_NOT_FOUND");

export const bookingNotCancellableError = () =>
  new AppError(
    status.CONFLICT,
    "Booking cannot be cancelled in its current state.",
    "BOOKING_NOT_CANCELLABLE",
  );

export const cancellationCreationConflictError = () =>
  new AppError(
    status.CONFLICT,
    "Cancellation could not be processed due to a concurrent conflict. Please try again.",
    "CANCELLATION_CREATION_CONFLICT",
  );

export const refundAmountInvalidError = () =>
  new AppError(
    status.CONFLICT,
    "Invalid refund calculation amount.",
    "REFUND_AMOUNT_INVALID",
  );

export const refundGatewayMismatchError = () =>
  new AppError(
    status.CONFLICT,
    "Refund gateway ID mismatch detected.",
    "REFUND_GATEWAY_MISMATCH",
  );
