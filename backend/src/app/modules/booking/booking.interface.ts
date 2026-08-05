import type { UserRole, UserStatus } from "../../../generated/prisma/enums";

export interface CreateBookingInput {
  roomId: string;
  checkIn: string; // YYYY-MM-DD hotel-local (display)
  checkOut: string; // YYYY-MM-DD hotel-local (display)
  checkInInstant: Date; // UTC boundary stored in DB
  checkOutInstant: Date; // UTC boundary stored in DB
  numberOfGuests: number;
  numberOfNights: number;
}

// Loaded inside the transaction for eligibility assertion
export interface BookingEligibilityUser {
  id: string;
  role: UserRole;
  status: UserStatus;
  phoneNumberVerified: boolean;
  nidHolderName: string | null;
  nidNumberEncrypted: string | null;
  nidFingerprint: string | null;
}

// Serialized response shape — all money as fixed-2 strings
export interface BookingResponseData {
  id: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  numberOfGuests: number;
  numberOfNights: number;
  totalAmount: string;
  depositAmount: string;
  remainingAmount: string;
  currency: string;
  bookingStatus: "PENDING";
  paymentStatus: "PENDING";
  paymentRequired: true;
  createdAt: string;
}
