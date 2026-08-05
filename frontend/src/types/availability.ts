export interface RoomAvailabilityQuery {
  checkIn: string;
  checkOut: string;
  guests?: number;
}

export interface RoomAvailabilityResponse {
  roomId: string;
  checkIn: string;
  checkOut: string;
  numberOfNights: number;
  available: boolean;
  reason?: string;
  totalAmount?: string;
  depositAmount?: string;
  remainingAmount?: string;
  currency?: string;
}
