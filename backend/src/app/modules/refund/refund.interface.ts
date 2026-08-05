export interface RefundStatusProjection {
  id: string;
  amount: string;
  currency: string;
  status: string;
  processedAt: string | null;
}

export interface RefundStatusResponse {
  bookingId: string;
  cancellation: {
    eligibleForRefund: boolean;
    refundPercentage: string;
    serviceFee: string;
    refundAmount: string;
    cancellationTime: string;
  };
  refund: RefundStatusProjection | null;
}
