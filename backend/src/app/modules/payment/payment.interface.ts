import type { PaymentStatus, PaymentType } from "../../../generated/prisma/enums";

export interface CreatePaymentIntentInput {
  bookingId: string;
}

export type PaymentInitializationState =
  | "REQUIRES_PAYMENT"
  | "PROCESSING"
  | "SUCCEEDED_AWAITING_WEBHOOK";

export interface CreatePaymentIntentResponse {
  paymentId: string;
  bookingId: string;
  amount: string;
  currency: string;
  state: PaymentInitializationState;
  clientSecret: string | null;
}

export interface PublicPaymentRecord {
  id: string;
  bookingId: string;
  amount: string;
  currency: string;
  paymentType: PaymentType;
  status: PaymentStatus;
  paidAt: string | null;
  failedAt: string | null;
  createdAt: string;
}

export interface PaymentStatusResponse {
  bookingId: string;
  payment: PublicPaymentRecord | null;
}
