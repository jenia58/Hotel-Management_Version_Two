export type AvailabilityReason =
  | "ROOM_OPERATIONALLY_UNAVAILABLE"
  | "ROOM_CAPACITY_EXCEEDED"
  | "ROOM_DATE_CONFLICT"
  | null;

export interface NormalizedAvailabilityQuery {
  checkIn: string;
  checkOut: string;
  checkInInstant: Date;
  checkOutInstant: Date;
  numberOfGuests: number;
  numberOfNights: number;
}

export interface AvailabilityResponse {
  roomId: string;
  checkIn: string;
  checkOut: string;
  numberOfGuests: number;
  numberOfNights: number;
  available: boolean;
  reason: AvailabilityReason;
}
