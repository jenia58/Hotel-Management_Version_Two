import { prisma } from "../../config/prisma";
import { roomNotFoundError } from "../room/room.error";
import { INVENTORY_RESERVING_BOOKING_STATUSES } from "./availability.constant";
import type {
  AvailabilityReason,
  AvailabilityResponse,
  NormalizedAvailabilityQuery,
} from "./availability.interface";

const createAvailabilityResult = (
  input: NormalizedAvailabilityQuery,
  roomId: string,
  available: boolean,
  reason: AvailabilityReason,
): AvailabilityResponse => ({
  roomId,
  checkIn: input.checkIn,
  checkOut: input.checkOut,
  numberOfGuests: input.numberOfGuests,
  numberOfNights: input.numberOfNights,
  available,
  reason,
});

const checkAvailability = async (
  roomId: string,
  input: NormalizedAvailabilityQuery,
): Promise<AvailabilityResponse> => {
  const room = await prisma.room.findFirst({
    where: { id: roomId, isDeleted: false },
    select: { id: true, status: true, capacity: true },
  });

  if (!room) throw roomNotFoundError();

  if (room.status !== "AVAILABLE") {
    return createAvailabilityResult(
      input,
      roomId,
      false,
      "ROOM_OPERATIONALLY_UNAVAILABLE",
    );
  }

  if (input.numberOfGuests > room.capacity) {
    return createAvailabilityResult(
      input,
      roomId,
      false,
      "ROOM_CAPACITY_EXCEEDED",
    );
  }

  const conflictingBooking = await prisma.booking.findFirst({
    where: {
      roomId,
      bookingStatus: { in: [...INVENTORY_RESERVING_BOOKING_STATUSES] },
      checkIn: { lt: input.checkOutInstant },
      checkOut: { gt: input.checkInInstant },
    },
    select: { id: true },
  });

  return createAvailabilityResult(
    input,
    roomId,
    conflictingBooking === null,
    conflictingBooking ? "ROOM_DATE_CONFLICT" : null,
  );
};

export const AvailabilityService = { checkAvailability };
