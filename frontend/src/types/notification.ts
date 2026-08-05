export type EmailStatus = "PENDING" | "SENT" | "FAILED";
export type EmailTemplate = "BOOKING_REQUEST_RECEIVED" | "BOOKING_CONFIRMED" | "BOOKING_CANCELLED";

export interface AdminEmailLogItem {
  id: string;
  userId: string;
  bookingId: string | null;
  template: EmailTemplate;
  recipient: string;
  subject: string;
  status: EmailStatus;
  attemptCount: number;
  providerMessageId: string | null;
  failureReason: string | null;
  sentAt: string | null;
  createdAt: string;
  updatedAt: string;
}
