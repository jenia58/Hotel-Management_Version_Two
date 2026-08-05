export type RoomStatus = "AVAILABLE" | "BOOKED" | "OCCUPIED" | "MAINTENANCE" | "UNAVAILABLE";

export interface PublicRoom {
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
