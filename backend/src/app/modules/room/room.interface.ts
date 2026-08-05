import type { Prisma, RoomStatus } from "../../../generated/prisma/client";
import type { publicRoomProjection, roomProjection } from "./room.constant";

export type RoomProjection = Prisma.RoomGetPayload<{
  select: typeof roomProjection;
}>;

export interface RoomResponse {
  id: string;
  roomNumber: string;
  name: string;
  type: string;
  description: string;
  pricePerNight: string;
  currency: string;
  capacity: number;
  beds: number;
  amenities: string[];
  imageUrl: string | null;
  status: RoomStatus;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface RoomListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface RoomListResult {
  data: RoomResponse[];
  meta: RoomListMeta;
}

export type PublicRoomRecord = Prisma.RoomGetPayload<{
  select: typeof publicRoomProjection;
}>;

export interface PublicRoomResponse {
  id: string;
  roomNumber: string;
  name: string;
  type: string;
  description: string;
  pricePerNight: string;
  currency: string;
  capacity: number;
  beds: number;
  amenities: string[];
  imageUrl: string | null;
  status: RoomStatus;
}

export interface PublicRoomListResult {
  data: PublicRoomResponse[];
  meta: RoomListMeta;
}
