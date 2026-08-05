export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "PARTIALLY_REFUNDED" | "REFUNDED";

export interface PublicPaymentRecord {
  id: string;
  bookingId: string;
  amount: string;
  currency: string;
  paymentType: "DEPOSIT" | "BALANCE" | "FULL_PAYMENT" | "REFUND";
  status: PaymentStatus;
  paidAt: string | null;
  failedAt: string | null;
  createdAt: string;
}

export interface PaymentStatusResponse {
  bookingId: string;
  payment: PublicPaymentRecord | null;
}

export interface CreatePaymentIntentResponse {
  paymentId: string;
  bookingId: string;
  amount: string;
  currency: string;
  state: "REQUIRES_PAYMENT" | "PROCESSING" | "SUCCEEDED_AWAITING_WEBHOOK";
  clientSecret: string | null;
}
