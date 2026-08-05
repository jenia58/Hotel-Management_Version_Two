import { BookingStatus } from "./booking";
import { PaymentStatus } from "./payment";

export interface AdminBookingListItem {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  roomId: string;
  roomNumber: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  numberOfGuests: number;
  numberOfNights: number;
  totalAmount: string;
  depositAmount: string;
  remainingAmount: string;
  currency: string;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  adminApprovedBy: string | null;
  approvedAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
}

export interface AdminApproveBookingResponse {
  id: string;
  bookingStatus: "CONFIRMED";
  paymentStatus: PaymentStatus;
  adminApprovedBy: string;
  approvedAt: string;
}

export interface AdminRejectBookingResponse {
  id: string;
  bookingStatus: "CANCELLED";
  paymentStatus: PaymentStatus;
  cancellation: {
    id: string;
    cancelledBy: string;
    reason: string;
    refundPercentage: string;
    serviceFee: string;
    refundAmount: string;
  };
  refund: {
    id: string;
    amount: string;
    currency: string;
    status: string;
  } | null;
  refundState: "NOT_REQUIRED" | "PROCESSING" | "SUCCEEDED" | "PENDING" | "RECONCILIATION_REQUIRED";
}
