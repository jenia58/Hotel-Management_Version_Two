export type BookingStatus = "PENDING" | "CONFIRMED" | "CHECKED_IN" | "COMPLETED" | "CANCELLED";

export type BookingPaymentFlowState =
  | "RECOVERING"
  | "PAYMENT_REQUIRED"
  | "PAYMENT_CONFIRMING"
  | "AWAITING_WEBHOOK"
  | "DEPOSIT_PAID"
  | "PAYMENT_FAILED"
  | "REFUNDED"
  | "RECONCILIATION_REQUIRED";

export interface CreateBookingInput {
  roomId: string;
  checkIn: string;
  checkOut: string;
  numberOfGuests: number;
}

export interface BookingResponseData {
  id: string;
  userId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  numberOfGuests: number;
  numberOfNights: number;
  totalAmount: string;
  depositAmount: string;
  remainingAmount: string;
  currency: string;
  bookingStatus: BookingStatus;
  createdAt: string;
}

export interface StoredBookingSummary {
  roomId: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  numberOfGuests: number;
  totalAmount: string;
  depositAmount: string;
  currency: string;
}
