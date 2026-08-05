import { prisma } from "../../config/prisma";
import { bookingNotFoundError } from "../cancellation/cancellation.error";
import type { RefundStatusResponse } from "./refund.interface";

const getRefundByBookingId = async (
  userId: string,
  bookingId: string,
): Promise<RefundStatusResponse> => {
  // Verify user owns the booking
  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, userId },
    select: { id: true },
  });
  if (!booking) throw bookingNotFoundError();

  // Load associated cancellation
  const cancellation = await prisma.cancellation.findUnique({
    where: { bookingId: booking.id },
    select: {
      eligibleForRefund: true,
      refundPercentage: true,
      serviceFee: true,
      refundAmount: true,
      cancellationTime: true,
      refunds: {
        select: {
          id: true,
          amount: true,
          currency: true,
          status: true,
          processedAt: true,
        },
        take: 1,
      },
    },
  });

  if (!cancellation) throw bookingNotFoundError();

  const refund = cancellation.refunds[0] ?? null;

  return {
    bookingId: booking.id,
    cancellation: {
      eligibleForRefund: cancellation.eligibleForRefund,
      refundPercentage: cancellation.refundPercentage.toFixed(2),
      serviceFee: cancellation.serviceFee.toFixed(2),
      refundAmount: cancellation.refundAmount.toFixed(2),
      cancellationTime: cancellation.cancellationTime.toISOString(),
    },
    refund: refund
      ? {
          id: refund.id,
          amount: refund.amount.toFixed(2),
          currency: refund.currency,
          status: refund.status,
          processedAt: refund.processedAt ? refund.processedAt.toISOString() : null,
        }
      : null,
  };
};

export const RefundService = { getRefundByBookingId };
