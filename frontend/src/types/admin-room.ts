import { RoomStatus } from "./room";

export interface CreateAdminRoomInput {
  roomNumber: string;
  name: string;
  type: string;
  description: string;
  pricePerNight: string;
  currency: string;
  capacity: number;
  beds: number;
  amenities: string[];
  status?: RoomStatus;
}

export type UpdateAdminRoomInput = Partial<CreateAdminRoomInput>;
