import status from "http-status";
import AppError from "../../errors/AppError";

export const bookingNotFoundError = () =>
  new AppError(status.NOT_FOUND, "Booking not found.", "BOOKING_NOT_FOUND");

export const bookingNotApprovableError = () =>
  new AppError(
    status.CONFLICT,
    "Booking cannot be approved in its current state.",
    "BOOKING_NOT_APPROVABLE",
  );

export const bookingNotRejectableError = () =>
  new AppError(
    status.CONFLICT,
    "Booking cannot be rejected in its current state.",
    "BOOKING_NOT_REJECTABLE",
  );

export const bookingCustomerNotEligibleError = () =>
  new AppError(
    status.CONFLICT,
    "Booking customer does not meet eligibility requirements.",
    "BOOKING_CUSTOMER_NOT_ELIGIBLE",
  );

export const depositPaymentRequiredError = () =>
  new AppError(
    status.CONFLICT,
    "A paid deposit is required for this action.",
    "DEPOSIT_PAYMENT_REQUIRED",
  );

export const paymentReconciliationRequiredError = () =>
  new AppError(
    status.CONFLICT,
    "Payment records for this booking require manual reconciliation.",
    "PAYMENT_RECONCILIATION_REQUIRED",
  );

export const roomNotAvailableError = () =>
  new AppError(
    status.CONFLICT,
    "This room is not available for the selected dates.",
    "ROOM_NOT_AVAILABLE",
  );

export const roomCapacityExceededError = () =>
  new AppError(
    status.CONFLICT,
    "The number of guests exceeds the room capacity.",
    "ROOM_CAPACITY_EXCEEDED",
  );

export const bookingStayDateExpiredError = () =>
  new AppError(
    status.CONFLICT,
    "The booking check-in date has already passed.",
    "BOOKING_STAY_DATE_EXPIRED",
  );

export const adminBookingUpdateConflictError = () =>
  new AppError(
    status.CONFLICT,
    "The booking update could not be completed due to a concurrent conflict. Please try again.",
    "ADMIN_BOOKING_UPDATE_CONFLICT",
  );

export const refundReconciliationRequiredError = () =>
  new AppError(
    status.CONFLICT,
    "Refund records for this booking require manual reconciliation.",
    "REFUND_RECONCILIATION_REQUIRED",
  );
