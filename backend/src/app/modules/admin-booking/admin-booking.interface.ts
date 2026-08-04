import { BookingStatus, PaymentStatus, PaymentType, RefundStatus } from "../../../generated/prisma/enums";
import type { AdminBookingSort } from "./admin-booking.constant";

export type AdminRejectionRefundState =
  | "NOT_REQUIRED"
  | "PENDING"
  | "PROCESSING"
  | "SUCCEEDED"
  | "GATEWAY_RETRY_REQUIRED"
  | "RECONCILIATION_REQUIRED";

export interface AdminBookingQueryInput {
  page?: number;
  limit?: number;
  bookingStatus?: BookingStatus;
  paymentStatus?: PaymentStatus;
  search?: string;
  sort?: AdminBookingSort;
}

export interface AdminCustomerProjection {
  id: string;
  name: string | null;
  email: string;
  phoneNumber: string | null;
  phoneNumberVerified: boolean;
  identityConfigured: boolean;
}

export interface AdminRoomProjection {
  id: string;
  roomNumber: string;
  name: string;
  type: string;
  status: string;
  isDeleted: boolean;
}

export interface AdminBookingListRecord {
  id: string;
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
  approvedAt: string | null;
  createdAt: string;
  customer: AdminCustomerProjection;
  room: AdminRoomProjection;
}

export interface AdminBookingListResponse {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  data: AdminBookingListRecord[];
}

export interface AdminPaymentSummary {
  id: string;
  amount: string;
  currency: string;
  paymentType: PaymentType;
  status: PaymentStatus;
  paidAt: string | null;
  failedAt: string | null;
  createdAt: string;
}

export interface AdminCancellationSummary {
  id: string;
  cancelledBy: string;
  reason: string;
  cancellationTime: string;
  eligibleForRefund: boolean;
  refundPercentage: string;
  serviceFee: string;
  refundAmount: string;
}

export interface AdminRefundSummary {
  id: string;
  amount: string;
  currency: string;
  status: RefundStatus;
  processedAt: string | null;
  createdAt: string;
}

export interface AdminApproverSummary {
  id: string;
  name: string | null;
  email: string;
  approvedAt: string;
}

export interface AdminBookingDetailResponse extends AdminBookingListRecord {
  payments: AdminPaymentSummary[];
  cancellation: AdminCancellationSummary | null;
  refunds: AdminRefundSummary[];
  approver: AdminApproverSummary | null;
}

export interface AdminApproveBookingResponse {
  id: string;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  adminApprovedBy: string;
  approvedAt: string;
}

export interface AdminRejectBookingResponse {
  id: string;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  cancellation: {
    id: string;
    cancelledBy: string;
    reason: string;
    refundPercentage?: string;
    serviceFee?: string;
    refundAmount: string;
  };
  refund: {
    id: string;
    amount: string;
    currency: string;
    status: RefundStatus;
  } | null;
  refundState: AdminRejectionRefundState;
}
