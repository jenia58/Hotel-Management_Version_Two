export interface CancelBookingInput {
  reason: string;
}

export interface CancellationRefundRecord {
  id: string;
  amount: string;
  currency: string;
  status: string;
  processedAt: string | null;
}

export interface CancellationRecord {
  eligibleForRefund: boolean;
  refundPercentage: string;
  serviceFee: string;
  refundAmount: string;
  cancellationTime: string;
}

export interface CancelBookingResponse {
  bookingId: string;
  cancellation: CancellationRecord;
  refund: CancellationRefundRecord | null;
}
