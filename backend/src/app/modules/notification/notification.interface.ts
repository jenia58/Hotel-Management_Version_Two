import { BookingStatus, EmailStatus, EmailTemplate, PaymentStatus, RefundStatus } from "../../../generated/prisma/enums";
import { Prisma } from "../../../generated/prisma/client";

export type EmailFailureCode =
  | "SMTP_NOT_CONFIGURED"
  | "SMTP_AUTH_FAILED"
  | "SMTP_CONNECTION_FAILED"
  | "SMTP_TIMEOUT"
  | "SMTP_RECIPIENT_REJECTED"
  | "SMTP_PROVIDER_REJECTED"
  | "SMTP_SEND_FAILED"
  | "EMAIL_CONTEXT_NOT_FOUND"
  | "EMAIL_RENDER_FAILED";

export class EmailDeliveryError extends Error {
  constructor(public readonly code: EmailFailureCode) {
    super(code);
    Object.setPrototypeOf(this, EmailDeliveryError.prototype);
  }
}

export type EmailDeliveryState =
  | "SENT"
  | "FAILED"
  | "ALREADY_SENT"
  | "ALREADY_CLAIMED"
  | "EMAIL_DELIVERY_BLOCKED_BY_ORDER";

export interface EmailDeliveryResult {
  state: EmailDeliveryState;
  emailLogId: string;
  status: EmailStatus;
  attemptCount: number;
}

export interface AdminEmailLogQueryInput {
  page?: number;
  limit?: number;
  status?: EmailStatus;
  template?: EmailTemplate;
  bookingId?: string;
  recipient?: string;
  sort?: "created_desc" | "created_asc" | "updated_desc";
}

export interface BookingEmailContext {
  customerName: string;
  booking: {
    id: string;
    checkIn: Date;
    checkOut: Date;
    numberOfGuests: number;
    numberOfNights: number;
    totalAmount: Prisma.Decimal;
    depositAmount: Prisma.Decimal;
    remainingAmount: Prisma.Decimal;
    currency: string;
    bookingStatus: BookingStatus;
    paymentStatus: PaymentStatus;
    approvedAt: Date | null;
    cancelledAt: Date | null;
  };
  room: {
    roomNumber: string;
    name: string;
    type: string;
  };
  cancellation?: {
    reason: string;
    cancelledBy: string;
    cancellationTime: Date;
    eligibleForRefund: boolean;
    refundPercentage: Prisma.Decimal;
    serviceFee: Prisma.Decimal;
    refundAmount: Prisma.Decimal;
  } | null;
  refund?: {
    amount: Prisma.Decimal;
    currency: string;
    status: RefundStatus;
    processedAt: Date | null;
  } | null;
}

export interface RenderedEmailBody {
  text: string;
  html: string;
}
