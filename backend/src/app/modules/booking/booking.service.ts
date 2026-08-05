import { Prisma } from "../../../generated/prisma/client";
import { envVars } from "../../config/env";
import { prisma } from "../../config/prisma";
import { findInventoryConflict } from "../../utils/booking-inventory";
import { formatHotelLocalDate } from "../../utils/hotel-date";
import { runSerializable } from "../../utils/run-serializable";
import { roomNotFoundError } from "../room/room.error";
import { BOOKING_POLICY } from "./booking.constant";
import {
  activeAccountRequiredError,
  authenticationRequiredError,
  bookingCreationConflictError,
  bookingPricingInvalidError,
  identityConfigurationRequiredError,
  insufficientPermissionsError,
  phoneVerificationRequiredError,
  roomCapacityExceededError,
  roomCurrencyNotSupportedError,
  roomNotAvailableError,
} from "./booking.error";
import type {
  BookingEligibilityUser,
  BookingResponseData,
  CreateBookingInput,
} from "./booking.interface";

import { enqueueBookingEmail } from "../notification/notification.outbox";
import { scheduleEmailDelivery } from "../notification/notification.dispatcher";

// ─── Projection ─────────────────────────────────────────────────────────────

const bookingProjection = {
  id: true,
  roomId: true,
  checkIn: true,
  checkOut: true,
  numberOfGuests: true,
  numberOfNights: true,
  totalAmount: true,
  depositAmount: true,
  remainingAmount: true,
  currency: true,
  bookingStatus: true,
  paymentStatus: true,
  createdAt: true,
} as const satisfies Prisma.BookingSelect;

type BookingRecord = Prisma.BookingGetPayload<{
  select: typeof bookingProjection;
}>;

// ─── Serializer ──────────────────────────────────────────────────────────────

const serializeBooking = (raw: BookingRecord): BookingResponseData => ({
  id: raw.id,
  roomId: raw.roomId,
  checkIn: formatHotelLocalDate(raw.checkIn, envVars.HOTEL_TIME_ZONE),
  checkOut: formatHotelLocalDate(raw.checkOut, envVars.HOTEL_TIME_ZONE),
  numberOfGuests: raw.numberOfGuests,
  numberOfNights: raw.numberOfNights,
  totalAmount: raw.totalAmount.toFixed(2),
  depositAmount: raw.depositAmount.toFixed(2),
  remainingAmount: raw.remainingAmount.toFixed(2),
  currency: raw.currency,
  bookingStatus: "PENDING",
  paymentStatus: "PENDING",
  paymentRequired: true,
  createdAt: raw.createdAt.toISOString(),
});

// ─── Eligibility assertion ───────────────────────────────────────────────────
// Called at the start of every transaction attempt.
// Order: exists → role USER → status ACTIVE → phone → identity.

const assertBookingEligibleUser = (
  user: (BookingEligibilityUser & { email?: string; name?: string }) | null,
): void => {
  if (!user) throw authenticationRequiredError();
  if (user.role !== "USER") throw insufficientPermissionsError();
  if (user.status !== "ACTIVE") throw activeAccountRequiredError();
  if (!user.phoneNumberVerified) throw phoneVerificationRequiredError();
  const identityConfigured = Boolean(
    user.nidHolderName &&
      user.nidNumberEncrypted &&
      user.nidFingerprint,
  );
  if (!identityConfigured) throw identityConfigurationRequiredError();
};

// ─── Service ─────────────────────────────────────────────────────────────────

const createBooking = async (
  userId: string,
  input: CreateBookingInput,
): Promise<BookingResponseData> => {
  const depositAmount = new Prisma.Decimal(BOOKING_POLICY.depositAmount);
  const maximumTotalAmount = new Prisma.Decimal(
    BOOKING_POLICY.maximumTotalAmount,
  );

  try {
    const { response, emailLogId } = await runSerializable(async () => {
      return await prisma.$transaction(
        async (tx) => {
          // ① Reload user — enforce full eligibility inside the transaction
          const user = await tx.user.findUnique({
            where: { id: userId },
            select: {
              id: true,
              role: true,
              status: true,
              name: true,
              email: true,
              phoneNumberVerified: true,
              nidHolderName: true,
              nidNumberEncrypted: true,
              nidFingerprint: true,
            },
          });
          assertBookingEligibleUser(user);

          // ② Load room — only the fields needed for business logic
          const room = await tx.room.findFirst({
            where: { id: input.roomId, isDeleted: false },
            select: {
              id: true,
              status: true,
              capacity: true,
              pricePerNight: true,
              currency: true,
            },
          });
          if (!room) throw roomNotFoundError();

          // ③ Room status
          if (room.status !== "AVAILABLE") throw roomNotAvailableError();

          // ④ Capacity
          if (input.numberOfGuests > room.capacity) {
            throw roomCapacityExceededError();
          }

          // ⑤ Currency
          if (room.currency !== BOOKING_POLICY.supportedCurrency) {
            throw roomCurrencyNotSupportedError();
          }

          // ⑥ Active booking conflict (CONFIRMED / CHECKED_IN only)
          const conflict = await findInventoryConflict(tx, {
            roomId: room.id,
            checkIn: input.checkInInstant,
            checkOut: input.checkOutInstant,
          });
          if (conflict) throw roomNotAvailableError();

          // ⑦ Calculate total first
          const totalAmount = room.pricePerNight.mul(input.numberOfNights);

          // ⑧ Enforce lower and upper bounds before computing balance
          if (
            totalAmount.lessThan(depositAmount) ||
            totalAmount.greaterThan(maximumTotalAmount)
          ) {
            throw bookingPricingInvalidError();
          }

          // ⑨ Balance (only after bounds pass)
          const remainingAmount = totalAmount.minus(depositAmount);

          // ⑩ Create PENDING/PENDING booking
          const booking = await tx.booking.create({
            data: {
              userId,
              roomId: room.id,
              checkIn: input.checkInInstant,
              checkOut: input.checkOutInstant,
              numberOfGuests: input.numberOfGuests,
              numberOfNights: input.numberOfNights,
              totalAmount,
              depositAmount,
              remainingAmount,
              currency: room.currency,
              bookingStatus: "PENDING",
              paymentStatus: "PENDING",
            },
            select: bookingProjection,
          });

          // ⑪ Create transactional EmailLog inside the same transaction
          const emailLog = await enqueueBookingEmail(tx, {
            userId: user!.id,
            bookingId: booking.id,
            template: "BOOKING_REQUEST_RECEIVED",
            recipient: user!.email,
          });

          return {
            response: serializeBooking(booking),
            emailLogId: emailLog.id,
          };
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    }, BOOKING_POLICY.maximumSerializableAttempts);

    // Trigger immediate delivery post-commit
    scheduleEmailDelivery(emailLogId);

    return response;
  } catch (error) {
    // Translate exhausted P2034 retries into a stable booking-conflict error.
    // AppError, P2002, P2004, pricing errors, and all others propagate unchanged.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2034"
    ) {
      throw bookingCreationConflictError();
    }
    throw error;
  }
};

export const BookingService = { createBooking };
