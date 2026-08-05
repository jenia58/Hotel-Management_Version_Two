import status from "http-status";
import AppError from "../../errors/AppError";

export {
  activeAccountRequiredError,
  authenticationRequiredError,
  identityConfigurationRequiredError,
  insufficientPermissionsError,
  phoneVerificationRequiredError,
} from "../../errors/auth.error";

export const bookingNotFoundError = () =>
  new AppError(
    status.NOT_FOUND,
    "Booking not found.",
    "BOOKING_NOT_FOUND",
  );

export const depositAlreadyPaidError = () =>
  new AppError(
    status.CONFLICT,
    "Deposit has already been paid for this booking.",
    "DEPOSIT_ALREADY_PAID",
  );

export const bookingNotPayableError = () =>
  new AppError(
    status.CONFLICT,
    "Booking is not payable.",
    "BOOKING_NOT_PAYABLE",
  );

export const paymentAmountInvalidError = () =>
  new AppError(
    status.UNPROCESSABLE_ENTITY,
    "Invalid payment deposit amount.",
    "PAYMENT_AMOUNT_INVALID",
  );

export const paymentCreationConflictError = () =>
  new AppError(
    status.CONFLICT,
    "Payment could not be created due to a concurrent conflict. Please try again.",
    "PAYMENT_CREATION_CONFLICT",
  );

export const paymentIntentNotReusableError = () =>
  new AppError(
    status.CONFLICT,
    "The payment intent for this deposit is no longer reusable.",
    "PAYMENT_INTENT_NOT_REUSABLE",
  );

export const paymentIntentMismatchError = () =>
  new AppError(
    status.CONFLICT,
    "Payment intent mismatch detected.",
    "PAYMENT_INTENT_MISMATCH",
  );

export const paymentIntentInvalidError = () =>
  new AppError(
    status.INTERNAL_SERVER_ERROR,
    "Invalid payment intent state received from gateway.",
    "PAYMENT_INTENT_INVALID",
  );

export const paymentReconciliationRequiredError = () =>
  new AppError(
    status.CONFLICT,
    "Payment request requires manual reconciliation.",
    "PAYMENT_RECONCILIATION_REQUIRED",
  );

export const stripeSignatureInvalidError = () =>
  new AppError(
    status.BAD_REQUEST,
    "Stripe webhook signature verification failed.",
    "STRIPE_SIGNATURE_INVALID",
  );
