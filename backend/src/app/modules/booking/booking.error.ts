import status from "http-status";
import AppError from "../../errors/AppError";

// Re-export eligibility errors from shared location.
// booking.service.ts imports these from here for locality.
export {
  activeAccountRequiredError,
  authenticationRequiredError,
  identityConfigurationRequiredError,
  insufficientPermissionsError,
  phoneVerificationRequiredError,
} from "../../errors/auth.error";

// Booking-domain and room-booking errors

export const roomNotAvailableError = () =>
  new AppError(
    status.CONFLICT,
    "This room is not available for the selected dates.",
    "ROOM_NOT_AVAILABLE",
  );

export const roomCapacityExceededError = () =>
  new AppError(
    status.BAD_REQUEST,
    "The number of guests exceeds the room capacity.",
    "ROOM_CAPACITY_EXCEEDED",
  );

export const roomCurrencyNotSupportedError = () =>
  new AppError(
    status.CONFLICT,
    "This room's currency is not supported for booking.",
    "ROOM_CURRENCY_NOT_SUPPORTED",
  );

export const bookingPricingInvalidError = () =>
  new AppError(
    status.CONFLICT,
    "The total amount is outside the supported booking price range.",
    "BOOKING_PRICING_INVALID",
  );

export const bookingCreationConflictError = () =>
  new AppError(
    status.CONFLICT,
    "The booking could not be created due to a concurrent conflict. Please try again.",
    "BOOKING_CREATION_CONFLICT",
  );
