import type { Prisma } from "../../generated/prisma/client";
import { INVENTORY_RESERVING_BOOKING_STATUSES } from "../constants/booking-inventory.constant";

export const findInventoryConflict = (
  client: Pick<Prisma.TransactionClient, "booking">,
  input: {
    roomId: string;
    checkIn: Date;
    checkOut: Date;
  },
) =>
  client.booking.findFirst({
    where: {
      roomId: input.roomId,
      bookingStatus: { in: [...INVENTORY_RESERVING_BOOKING_STATUSES] },
      checkIn: { lt: input.checkOut },
      checkOut: { gt: input.checkIn },
    },
    select: { id: true },
  });
