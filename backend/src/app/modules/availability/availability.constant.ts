import type { BookingStatus } from "../../../generated/prisma/client";

export const INVENTORY_RESERVING_BOOKING_STATUSES = [
  "CONFIRMED",
  "CHECKED_IN",
] as const satisfies readonly BookingStatus[];
