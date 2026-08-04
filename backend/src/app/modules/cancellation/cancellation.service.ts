import { Prisma } from "../../../generated/prisma/client";
import { getRefundEnv } from "../../config/integration-env";
import { prisma } from "../../config/prisma";
import { stripe } from "../../config/stripe";
import { runSerializable } from "../../utils/run-serializable";
import type { CancelBookingInput, CancelBookingResponse } from "./cancellation.interface";
import { REFUND_POLICY } from "./cancellation.constant";
import {
  bookingNotCancellableError,
  bookingNotFoundError,
  cancellationCreationConflictError,
  refundGatewayMismatchError,
} from "./cancellation.error";

// ─── Stripe Refund Status Mapping ────────────────────────────────────────────

const mapStripeRefundStatus = (
  stripeStatus: string,
): "PROCESSING" | "SUCCEEDED" | "FAILED" | "CANCELLED" | "PENDING" => {
  switch (stripeStatus) {
    case "succeeded":
      return "SUCCEEDED";
    case "failed":
      return "FAILED";
    case "canceled":
      return "CANCELLED";
    case "pending":
    case "requires_action":
    default:
      return "PROCESSING";
  }
};

// ─── Serializer ───────────────────────────────────────────────────────────────

const serializeCancellationResponse = (
  bookingId: string,
  cancellation: {
    eligibleForRefund: boolean;
    refundPercentage: Prisma.Decimal;
    serviceFee: Prisma.Decimal;
    refundAmount: Prisma.Decimal;
    cancellationTime: Date;
  },
  refund: {
    id: string;
    amount: Prisma.Decimal;
    currency: string;
    status: string;
    processedAt: Date | null;
  } | null,
): CancelBookingResponse => ({
  bookingId,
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
});

// ─── Stripe Refund Initializer (post-transaction) ────────────────────────────

const initStripeRefund = async (
  refund: {
    id: string;
    cancellationId: string;
    bookingId: string;
    paymentId: string;
    amount: Prisma.Decimal;
    status: string;
    gatewayRefundId: string | null;
  },
  gatewayPaymentId: string,
): Promise<void> => {
  // Only proceed if local refund is still PENDING with no gateway ID attached
  if (refund.status !== "PENDING" || refund.gatewayRefundId !== null) return;

  const cents = refund.amount.mul(100).toDecimalPlaces(0).toNumber();

  const stripeRefund = await stripe.refunds.create(
    {
      payment_intent: gatewayPaymentId,
      amount: cents,
      reason: "requested_by_customer",
      metadata: {
        refundId: refund.id,
        cancellationId: refund.cancellationId,
        bookingId: refund.bookingId,
        paymentId: refund.paymentId,
      },
    },
    { idempotencyKey: `stripe:refund:${refund.id}` },
  );

  const mappedStatus = mapStripeRefundStatus(stripeRefund.status ?? "pending");

  const updated = await prisma.refund.updateMany({
    where: {
      id: refund.id,
      OR: [{ gatewayRefundId: null }, { gatewayRefundId: stripeRefund.id }],
    },
    data: {
      gatewayRefundId: stripeRefund.id,
      status: mappedStatus,
    },
  });

  if (updated.count === 0) {
    const current = await prisma.refund.findUnique({
      where: { id: refund.id },
      select: { gatewayRefundId: true },
    });
    if (current?.gatewayRefundId !== stripeRefund.id) {
      throw refundGatewayMismatchError();
    }
  }
};

// ─── Service Method ───────────────────────────────────────────────────────────

const cancelBooking = async (
  userId: string,
  bookingId: string,
  input: CancelBookingInput,
): Promise<CancelBookingResponse> => {
  // ① Stable timestamp captured before the transaction loop
  const cancellationTime = new Date();

  let transactionResult: {
    cancellation: {
      id: string;
      bookingId: string;
      eligibleForRefund: boolean;
      refundPercentage: Prisma.Decimal;
      serviceFee: Prisma.Decimal;
      refundAmount: Prisma.Decimal;
      cancellationTime: Date;
    };
    refund: {
      id: string;
      cancellationId: string;
      bookingId: string;
      paymentId: string;
      amount: Prisma.Decimal;
      currency: string;
      status: string;
      processedAt: Date | null;
      gatewayRefundId: string | null;
    } | null;
    paidPayment: { gatewayPaymentId: string | null } | null;
  };

  try {
    transactionResult = await runSerializable(async () => {
      return await prisma.$transaction(
        async (tx) => {
          // ② Reload user — role USER, status ACTIVE
          const user = await tx.user.findUnique({
            where: { id: userId },
            select: { id: true, role: true, status: true },
          });
          if (!user || user.role !== "USER" || user.status !== "ACTIVE") {
            throw bookingNotFoundError();
          }

          // ③ Load owned booking
          const booking = await tx.booking.findFirst({
            where: { id: bookingId, userId },
            select: {
              id: true,
              checkIn: true,
              bookingStatus: true,
            },
          });
          if (!booking) throw bookingNotFoundError();

          // ④ Idempotency — check for existing cancellation
          const existingCancellation = await tx.cancellation.findUnique({
            where: { bookingId: booking.id },
            select: {
              id: true,
              bookingId: true,
              eligibleForRefund: true,
              refundPercentage: true,
              serviceFee: true,
              refundAmount: true,
              cancellationTime: true,
              refunds: {
                select: {
                  id: true,
                  cancellationId: true,
                  bookingId: true,
                  paymentId: true,
                  amount: true,
                  currency: true,
                  status: true,
                  processedAt: true,
                  gatewayRefundId: true,
                },
                take: 1,
              },
            },
          });

          if (existingCancellation) {
            const existingRefund = existingCancellation.refunds[0] ?? null;
            // Resolve paidPayment for potential Stripe resume
            let paidPaymentForResume: { gatewayPaymentId: string | null } | null = null;
            if (existingRefund?.status === "PENDING" && existingRefund.gatewayRefundId === null) {
              paidPaymentForResume = await tx.payment.findFirst({
                where: {
                  bookingId: booking.id,
                  gateway: "STRIPE",
                  paymentType: "DEPOSIT",
                  status: "PAID",
                },
                select: { gatewayPaymentId: true },
              });
            }
            return {
              cancellation: existingCancellation,
              refund: existingRefund,
              paidPayment: paidPaymentForResume,
            };
          }

          // ⑤ Validate booking status
          const cancellableStatuses = ["PENDING", "CONFIRMED"] as const;
          if (
            !cancellableStatuses.includes(
              booking.bookingStatus as (typeof cancellableStatuses)[number],
            )
          ) {
            throw bookingNotCancellableError();
          }

          // ⑥ Refund eligibility window
          const eligibilityThresholdMs =
            REFUND_POLICY.eligibilityHours * 60 * 60 * 1000;
          const millisecondsUntilCheckIn =
            booking.checkIn.getTime() - cancellationTime.getTime();
          const eligibleForRefund =
            millisecondsUntilCheckIn >= eligibilityThresholdMs;

          // ⑦ Resolve source Payment (STRIPE DEPOSIT PAID)
          const paidPayment = await tx.payment.findFirst({
            where: {
              bookingId: booking.id,
              gateway: "STRIPE",
              paymentType: "DEPOSIT",
              status: "PAID",
            },
            select: { id: true, amount: true, currency: true, gatewayPaymentId: true },
          });

          // ⑧ Refund amount calculation
          const serviceFee = new Prisma.Decimal(getRefundEnv().REFUND_SERVICE_FEE);
          const refundPercentage = eligibleForRefund
            ? new Prisma.Decimal(REFUND_POLICY.refundPercentage)
            : new Prisma.Decimal("0.00");

          let refundAmount = new Prisma.Decimal("0.00");
          if (eligibleForRefund && paidPayment) {
            const refundBase = paidPayment.amount
              .mul(refundPercentage)
              .div(100)
              .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
            refundAmount = Prisma.Decimal.max(
              refundBase.minus(serviceFee),
              new Prisma.Decimal("0.00"),
            );
          }

          // ⑨ Create Cancellation record
          const cancellation = await tx.cancellation.create({
            data: {
              bookingId: booking.id,
              cancelledBy: "USER",
              cancelledByUserId: userId,
              reason: input.reason,
              cancellationTime,
              eligibleForRefund,
              refundPercentage,
              serviceFee,
              refundAmount,
            },
            select: {
              id: true,
              bookingId: true,
              eligibleForRefund: true,
              refundPercentage: true,
              serviceFee: true,
              refundAmount: true,
              cancellationTime: true,
            },
          });

          // ⑩ Mark booking as CANCELLED
          await tx.booking.update({
            where: { id: booking.id },
            data: {
              bookingStatus: "CANCELLED",
              cancelledAt: cancellationTime,
            },
          });

          // ⑪ Create local Refund (only when eligible, positive amount, and payment exists)
          let refund: {
            id: string;
            cancellationId: string;
            bookingId: string;
            paymentId: string;
            amount: Prisma.Decimal;
            currency: string;
            status: string;
            processedAt: Date | null;
            gatewayRefundId: string | null;
          } | null = null;

          if (eligibleForRefund && refundAmount.greaterThan(0) && paidPayment) {
            refund = await tx.refund.create({
              data: {
                cancellationId: cancellation.id,
                bookingId: booking.id,
                paymentId: paidPayment.id,
                amount: refundAmount,
                currency: paidPayment.currency,
                status: "PENDING",
              },
              select: {
                id: true,
                cancellationId: true,
                bookingId: true,
                paymentId: true,
                amount: true,
                currency: true,
                status: true,
                processedAt: true,
                gatewayRefundId: true,
              },
            });
          }

          return {
            cancellation,
            refund,
            paidPayment: paidPayment
              ? { gatewayPaymentId: paidPayment.gatewayPaymentId }
              : null,
          };
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    }, REFUND_POLICY.maximumSerializableAttempts);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2034"
    ) {
      throw cancellationCreationConflictError();
    }
    throw error;
  }

  const { cancellation, refund, paidPayment } = transactionResult;

  // ⑫ Post-transaction: submit Stripe refund if a pending refund exists
  if (
    refund !== null &&
    refund.status === "PENDING" &&
    refund.gatewayRefundId === null &&
    paidPayment?.gatewayPaymentId
  ) {
    await initStripeRefund(refund, paidPayment.gatewayPaymentId);

    // Re-fetch updated refund status for the response
    const refreshed = await prisma.refund.findUnique({
      where: { id: refund.id },
      select: {
        id: true,
        cancellationId: true,
        bookingId: true,
        paymentId: true,
        amount: true,
        currency: true,
        status: true,
        processedAt: true,
        gatewayRefundId: true,
      },
    });
    if (refreshed) {
      return serializeCancellationResponse(
        cancellation.bookingId,
        cancellation,
        refreshed,
      );
    }
  }

  return serializeCancellationResponse(cancellation.bookingId, cancellation, refund);
};

export const CancellationService = { cancelBooking };
