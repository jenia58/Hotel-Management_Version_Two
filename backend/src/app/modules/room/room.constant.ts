import type { Prisma } from "../../../generated/prisma/client";

export const ROOM_LIMITS = {
  maxCapacity: 20,
  maxBeds: 10,
  maxAmenities: 50,
  maxAmenityLength: 100,
  maxDescriptionLength: 2_000,
  maxPathIdLength: 128,
  maxPage: 1_000_000,
  maxPageSize: 100,
} as const;

export const ADMIN_WRITABLE_ROOM_STATUSES = [
  "AVAILABLE",
  "MAINTENANCE",
  "UNAVAILABLE",
] as const;

export const ROOM_STATUSES = [
  "AVAILABLE",
  "BOOKED",
  "OCCUPIED",
  "MAINTENANCE",
  "UNAVAILABLE",
] as const;

export const PUBLIC_ROOM_SORT_VALUES = ["price_asc", "price_desc"] as const;

export type PublicRoomSort = (typeof PUBLIC_ROOM_SORT_VALUES)[number];

export const roomProjection = {
  id: true,
  roomNumber: true,
  name: true,
  type: true,
  description: true,
  pricePerNight: true,
  currency: true,
  capacity: true,
  beds: true,
  amenities: true,
  imageUrl: true,
  status: true,
  isDeleted: true,
  deletedAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const publicRoomProjection = {
  id: true,
  roomNumber: true,
  name: true,
  type: true,
  description: true,
  pricePerNight: true,
  currency: true,
  capacity: true,
  beds: true,
  amenities: true,
  imageUrl: true,
  status: true,
} as const;

export const PUBLIC_ROOM_SORT = {
  price_asc: [{ pricePerNight: "asc" }, { id: "asc" }],
  price_desc: [{ pricePerNight: "desc" }, { id: "asc" }],
} satisfies Record<PublicRoomSort, Prisma.RoomOrderByWithRelationInput[]>;

export const escapeLikePattern = (value: string): string =>
  value.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
