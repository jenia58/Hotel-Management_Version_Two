import { prisma } from "../../config/prisma";
import { findInventoryConflict } from "../../utils/booking-inventory";
import { roomNotFoundError } from "../room/room.error";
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

  const conflictingBooking = await findInventoryConflict(prisma, {
    roomId,
    checkIn: input.checkInInstant,
    checkOut: input.checkOutInstant,
  });


  return createAvailabilityResult(
    input,
    roomId,
    conflictingBooking === null,
    conflictingBooking ? "ROOM_DATE_CONFLICT" : null,
  );
};

export const AvailabilityService = { checkAvailability };
