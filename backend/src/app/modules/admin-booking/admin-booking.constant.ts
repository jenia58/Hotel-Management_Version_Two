import { Prisma } from "../../../generated/prisma/client";

export const ADMIN_BOOKING_LIMITS = {
  maxPage: 1000000,
  defaultPage: 1,
  maxLimit: 100,
  defaultLimit: 20,
} as const;

export type AdminBookingSort = "created_desc" | "created_asc" | "checkin_asc" | "checkin_desc";

export const ADMIN_BOOKING_SORT = {
  created_desc: [
    { createdAt: "desc" },
    { id: "asc" },
  ],
  created_asc: [
    { createdAt: "asc" },
    { id: "asc" },
  ],
  checkin_asc: [
    { checkIn: "asc" },
    { id: "asc" },
  ],
  checkin_desc: [
    { checkIn: "desc" },
    { id: "asc" },
  ],
} satisfies Record<
  AdminBookingSort,
  Prisma.BookingOrderByWithRelationInput[]
>;
