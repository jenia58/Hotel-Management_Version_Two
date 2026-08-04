import type Stripe from "stripe";
import { Prisma } from "../../../generated/prisma/client";
import { RefundStatus } from "../../../generated/prisma/enums";
import { prisma } from "../../config/prisma";
import { stripe } from "../../config/stripe";
import { refundAmountInvalidError } from "../cancellation/cancellation.error";

export type StripeRefundInitializationState =
  | "INITIALIZED"
  | "ALREADY_INITIALIZED"
  | "GATEWAY_RETRY_REQUIRED"
  | "RECONCILIATION_REQUIRED";

export interface StripeRefundInitializationResult {
  state: StripeRefundInitializationState;
  refundId: string;
  status: RefundStatus;
  safeReason?: string;
}

export interface InitializeStripeRefundInput {
  refundId: string;
  gatewayPaymentId: string;
  reason?: "requested_by_customer";
}

const mapStripeRefundStatus = (
  stripeStatus: string,
): RefundStatus => {
  switch (stripeStatus) {
    case "succeeded":
      return RefundStatus.SUCCEEDED;
    case "failed":
      return RefundStatus.FAILED;
    case "canceled":
      return RefundStatus.CANCELLED;
    case "pending":
    case "requires_action":
    default:
      return RefundStatus.PROCESSING;
  }
};

export const initializeStripeRefund = async (
  input: InitializeStripeRefundInput,
): Promise<StripeRefundInitializationResult> => {
  // ① Load the local Refund with its source Payment
  const refund = await prisma.refund.findUnique({
    where: { id: input.refundId },
    include: { payment: true },
  });

  if (!refund) {
    throw new Error("Refund not found");
  }

  if (refund.paymentId !== refund.payment.id) {
    return {
      state: "RECONCILIATION_REQUIRED",
      refundId: refund.id,
      status: refund.status,
      safeReason: "Payment record mismatch",
    };
  }

  // ② Verify source Payment invariants
  if (
    refund.payment.gateway !== "STRIPE" ||
    refund.payment.paymentType !== "DEPOSIT" ||
    !refund.payment.gatewayPaymentId
  ) {
    return {
      state: "RECONCILIATION_REQUIRED",
      refundId: refund.id,
      status: refund.status,
      safeReason: "Invalid source payment type or missing gateway payment ID",
    };
  }

  if (refund.currency.toUpperCase() !== refund.payment.currency.toUpperCase()) {
    return {
      state: "RECONCILIATION_REQUIRED",
      refundId: refund.id,
      status: refund.status,
      safeReason: "Currency mismatch between refund and payment",
    };
  }

  if (refund.amount.lessThanOrEqualTo(0)) {
    throw refundAmountInvalidError();
  }

  // Calculate remaining refundable amount
  const aggregate = await prisma.refund.aggregate({
    where: {
      paymentId: refund.paymentId,
      status: "SUCCEEDED",
      id: { not: refund.id }, // exclude current refund record
    },
    _sum: { amount: true },
  });
  const totalRefunded = aggregate._sum.amount ?? new Prisma.Decimal(0);
  const remainingRefundable = refund.payment.amount.minus(totalRefunded);

  if (refund.amount.greaterThan(remainingRefundable)) {
    return {
      state: "RECONCILIATION_REQUIRED",
      refundId: refund.id,
      status: refund.status,
      safeReason: "Refund amount exceeds remaining refundable amount",
    };
  }

  // ③ Cent-precision check (no rounding)
  const minorUnits = refund.amount.mul(100);
  if (
    !minorUnits.isInteger() ||
    minorUnits.lessThanOrEqualTo(0) ||
    minorUnits.greaterThan(Number.MAX_SAFE_INTEGER)
  ) {
    throw refundAmountInvalidError();
  }
  const stripeAmount = minorUnits.toNumber();

  // ④ gatewayRefundId check & Staleness retry window
  if (refund.gatewayRefundId) {
    return {
      state: "ALREADY_INITIALIZED",
      refundId: refund.id,
      status: refund.status,
    };
  }

  const isStale = Date.now() - refund.createdAt.getTime() >= 23 * 60 * 60 * 1000;
  if (isStale) {
    return {
      state: "RECONCILIATION_REQUIRED",
      refundId: refund.id,
      status: refund.status,
      safeReason: "Refund request is older than approved retry window",
    };
  }

  // ⑤ Attempt Stripe refund
  let stripeRefund: Stripe.Refund;
  try {
    const refundParams: Stripe.RefundCreateParams = {
      payment_intent: refund.payment.gatewayPaymentId,
      amount: stripeAmount,
      metadata: {
        refundId: refund.id,
        cancellationId: refund.cancellationId,
        bookingId: refund.bookingId,
        paymentId: refund.paymentId,
      },
    };

    if (input.reason) {
      refundParams.reason = input.reason;
    }

    stripeRefund = await stripe.refunds.create(
      refundParams,
      { idempotencyKey: `stripe:refund:${refund.id}` },
    );
  } catch (error: any) {
    const isTemporary =
      error.statusCode === 429 ||
      (error.statusCode && error.statusCode >= 500) ||
      error.code === "ETIMEOUT" ||
      error.code === "ENOTFOUND" ||
      error.code === "ECONNREFUSED" ||
      error.message?.toLowerCase().includes("timeout") ||
      error.message?.toLowerCase().includes("network");

    if (isTemporary) {
      return {
        state: "GATEWAY_RETRY_REQUIRED",
        refundId: refund.id,
        status: refund.status,
        safeReason: "Temporary gateway issue",
      };
    }

    const stripeReason = error.message?.slice(0, 255) || "Stripe refund creation failed";

    // Guarded update of local Refund to FAILED
    const failedUpdate = await prisma.refund.updateMany({
      where: {
        id: refund.id,
        status: { in: ["PENDING", "PROCESSING"] },
        gatewayRefundId: null,
      },
      data: {
        status: RefundStatus.FAILED,
        failureReason: stripeReason,
      },
    });

    if (failedUpdate.count === 0) {
      const current = await prisma.refund.findUnique({
        where: { id: refund.id },
        select: { status: true, gatewayRefundId: true },
      });
      if (current?.status === RefundStatus.SUCCEEDED) {
        return {
          state: "ALREADY_INITIALIZED",
          refundId: refund.id,
          status: RefundStatus.SUCCEEDED,
        };
      }
      if (current?.gatewayRefundId !== null) {
        return {
          state: "RECONCILIATION_REQUIRED",
          refundId: refund.id,
          status: current?.status ?? refund.status,
          safeReason: "Gateway refund ID exists on local failed stripe call",
        };
      }
    }

    return {
      state: "RECONCILIATION_REQUIRED",
      refundId: refund.id,
      status: RefundStatus.FAILED,
      safeReason: stripeReason,
    };
  }

  // ⑥ Successful Stripe call: Update DB with Webhook Race Guard
  const mappedStatus = mapStripeRefundStatus(stripeRefund.status ?? "pending");

  const updated = await prisma.refund.updateMany({
    where: {
      id: refund.id,
      status: { in: ["PENDING", "PROCESSING"] },
      OR: [
        { gatewayRefundId: null },
        { gatewayRefundId: stripeRefund.id },
      ],
    },
    data: {
      gatewayRefundId: stripeRefund.id,
      status: mappedStatus,
    },
  });

  if (updated.count === 0) {
    const current = await prisma.refund.findUnique({
      where: { id: refund.id },
      select: { status: true, gatewayRefundId: true },
    });
    if (current?.status === RefundStatus.SUCCEEDED) {
      return {
        state: "ALREADY_INITIALIZED",
        refundId: refund.id,
        status: RefundStatus.SUCCEEDED,
      };
    }
    if (current?.gatewayRefundId !== stripeRefund.id) {
      return {
        state: "RECONCILIATION_REQUIRED",
        refundId: refund.id,
        status: current?.status ?? refund.status,
        safeReason: "Conflict in gateway refund ID assignment",
      };
    }
    return {
      state: "ALREADY_INITIALIZED",
      refundId: refund.id,
      status: current.status,
    };
  }

  return {
    state: "INITIALIZED",
    refundId: refund.id,
    status: mappedStatus,
  };
};

export const toAdminRefundState = (
  result: StripeRefundInitializationResult,
): "NOT_REQUIRED" | "PENDING" | "PROCESSING" | "SUCCEEDED" | "GATEWAY_RETRY_REQUIRED" | "RECONCILIATION_REQUIRED" => {
  switch (result.state) {
    case "GATEWAY_RETRY_REQUIRED":
      return "GATEWAY_RETRY_REQUIRED";
    case "RECONCILIATION_REQUIRED":
      return "RECONCILIATION_REQUIRED";
    case "INITIALIZED":
    case "ALREADY_INITIALIZED":
      if (result.status === RefundStatus.SUCCEEDED) {
        return "SUCCEEDED";
      }
      if (result.status === RefundStatus.PROCESSING) {
        return "PROCESSING";
      }
      return "PENDING";
  }
};
