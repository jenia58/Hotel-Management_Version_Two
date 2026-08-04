import type Stripe from "stripe";
import { Prisma } from "../../../generated/prisma/client";
import { prisma } from "../../config/prisma";
import { stripe } from "../../config/stripe";
import { findInventoryConflict } from "../../utils/booking-inventory";
import { runSerializable } from "../../utils/run-serializable";
import { BOOKING_POLICY } from "../booking/booking.constant";
import { roomNotAvailableError } from "../booking/booking.error";
import type { BookingEligibilityUser } from "../booking/booking.interface";
import {
  bookingNotFoundError,
  bookingNotPayableError,
  depositAlreadyPaidError,
  paymentAmountInvalidError,
  paymentCreationConflictError,
  paymentIntentInvalidError,
  paymentIntentMismatchError,
  paymentIntentNotReusableError,
  paymentReconciliationRequiredError,
} from "./payment.error";
import type {
  CreatePaymentIntentInput,
  CreatePaymentIntentResponse,
  PaymentStatusResponse,
  PublicPaymentRecord,
} from "./payment.interface";

// ─── Projection for Public Status Endpoint ───────────────────────────────────

const publicPaymentProjection = {
  id: true,
  bookingId: true,
  amount: true,
  currency: true,
  paymentType: true,
  status: true,
  paidAt: true,
  failedAt: true,
  createdAt: true,
} as const satisfies Prisma.PaymentSelect;

type PublicPaymentQueryResult = Prisma.PaymentGetPayload<{
  select: typeof publicPaymentProjection;
}>;

const serializePublicPayment = (raw: PublicPaymentQueryResult): PublicPaymentRecord => ({
  id: raw.id,
  bookingId: raw.bookingId,
  amount: raw.amount.toFixed(2),
  currency: raw.currency,
  paymentType: raw.paymentType,
  status: raw.status,
  paidAt: raw.paidAt ? raw.paidAt.toISOString() : null,
  failedAt: raw.failedAt ? raw.failedAt.toISOString() : null,
  createdAt: raw.createdAt.toISOString(),
});

// ─── Eligibility Assertion Inside Transaction ────────────────────────────────

const assertPaymentEligibleUser = (user: BookingEligibilityUser | null): void => {
  if (!user) throw bookingNotFoundError();
  if (user.role !== "USER") throw bookingNotFoundError();
  if (user.status !== "ACTIVE") throw bookingNotFoundError();
  if (!user.phoneNumberVerified) throw bookingNotFoundError();
  const identityConfigured = Boolean(
    user.nidHolderName && user.nidNumberEncrypted && user.nidFingerprint,
  );
  if (!identityConfigured) throw bookingNotFoundError();
};

// ─── Service Methods ──────────────────────────────────────────────────────────

const createPaymentIntent = async (
  userId: string,
  input: CreatePaymentIntentInput,
): Promise<CreatePaymentIntentResponse> => {
  let transactionResult: {
    payment: Prisma.PaymentGetPayload<{ select: typeof publicPaymentProjection & { gatewayPaymentId: true; idempotencyKey: true; userId: true; gateway: true; paymentType: true } }>;
    booking: { id: string; depositAmount: Prisma.Decimal; currency: string };
  };

  try {
    transactionResult = await runSerializable(async () => {
      return await prisma.$transaction(
        async (tx) => {
          // ① Reload user & enforce eligibility inside transaction
          const user = await tx.user.findUnique({
            where: { id: userId },
            select: {
              id: true,
              role: true,
              status: true,
              phoneNumberVerified: true,
              nidHolderName: true,
              nidNumberEncrypted: true,
              nidFingerprint: true,
            },
          });
          assertPaymentEligibleUser(user);

          // ② Load owned booking
          const booking = await tx.booking.findFirst({
            where: { id: input.bookingId, userId },
            select: {
              id: true,
              roomId: true,
              checkIn: true,
              checkOut: true,
              numberOfGuests: true,
              currency: true,
              depositAmount: true,
              bookingStatus: true,
              paymentStatus: true,
            },
          });
          if (!booking) throw bookingNotFoundError();

          // ③ Validate booking & payment status
          if (booking.bookingStatus !== "PENDING") throw bookingNotPayableError();
          if (booking.paymentStatus === "PAID") throw depositAlreadyPaidError();
          if (booking.paymentStatus !== "PENDING" && booking.paymentStatus !== "FAILED") {
            throw bookingNotPayableError();
          }

          // ④ Load room & check status / capacity / currency / deposit amount
          const room = await tx.room.findFirst({
            where: { id: booking.roomId, isDeleted: false },
            select: { id: true, status: true, capacity: true },
          });
          if (!room || room.status !== "AVAILABLE") throw roomNotAvailableError();
          if (booking.numberOfGuests > room.capacity) throw roomNotAvailableError();

          // ⑤ Check inventory conflict
          const conflict = await findInventoryConflict(tx, {
            roomId: room.id,
            checkIn: booking.checkIn,
            checkOut: booking.checkOut,
          });
          if (conflict) throw roomNotAvailableError();

          // ⑥ Validate currency & exact deposit amount ($20.00 USD)
          if (booking.currency !== "USD") throw bookingNotPayableError();
          if (!booking.depositAmount.equals(BOOKING_POLICY.depositAmount)) {
            throw paymentAmountInvalidError();
          }

          // ⑦ Deterministic idempotency key & upsert local Payment
          const idempotencyKey = `stripe:deposit:${booking.id}`;
          const payment = await tx.payment.upsert({
            where: { idempotencyKey },
            update: {},
            create: {
              bookingId: booking.id,
              userId,
              gateway: "STRIPE",
              paymentType: "DEPOSIT",
              amount: booking.depositAmount,
              currency: booking.currency,
              status: "PENDING",
              idempotencyKey,
            },
            select: {
              ...publicPaymentProjection,
              gatewayPaymentId: true,
              idempotencyKey: true,
              userId: true,
              gateway: true,
              paymentType: true,
            },
          });

          // ⑧ Assert reused payment row properties
          if (
            payment.bookingId !== booking.id ||
            payment.userId !== userId ||
            payment.gateway !== "STRIPE" ||
            payment.paymentType !== "DEPOSIT" ||
            !payment.amount.equals(booking.depositAmount) ||
            payment.currency !== booking.currency ||
            payment.idempotencyKey !== idempotencyKey
          ) {
            throw paymentIntentMismatchError();
          }

          return { payment, booking };
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    }, BOOKING_POLICY.maximumSerializableAttempts);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2034"
    ) {
      throw paymentCreationConflictError();
    }
    throw error;
  }

  const { payment, booking } = transactionResult;

  // Handle terminal local status
  if (payment.status === "PAID") throw depositAlreadyPaidError();
  if (payment.status === "REFUNDED" || payment.status === "PARTIALLY_REFUNDED") {
    throw bookingNotPayableError();
  }

  // Compute minor units (cents for USD)
  const minorUnits = booking.depositAmount.mul(100);
  if (
    !minorUnits.isInteger() ||
    minorUnits.lessThanOrEqualTo(0) ||
    minorUnits.greaterThan(Number.MAX_SAFE_INTEGER)
  ) {
    throw paymentAmountInvalidError();
  }
  const stripeAmount = minorUnits.toNumber();

  // If existing gatewayPaymentId is attached to local payment:
  if (payment.gatewayPaymentId) {
    const paymentIntent = await stripe.paymentIntents.retrieve(
      payment.gatewayPaymentId,
    );

    // Verify retrieved PaymentIntent fields match local Payment
    if (
      paymentIntent.id !== payment.gatewayPaymentId ||
      paymentIntent.metadata?.paymentId !== payment.id ||
      paymentIntent.metadata?.bookingId !== payment.bookingId ||
      paymentIntent.amount !== stripeAmount ||
      paymentIntent.currency.toUpperCase() !== payment.currency.toUpperCase()
    ) {
      throw paymentIntentMismatchError();
    }

    switch (paymentIntent.status) {
      case "requires_payment_method":
      case "requires_confirmation":
      case "requires_action": {
        if (!paymentIntent.client_secret) throw paymentIntentInvalidError();

        // If local state was FAILED, reset back to PENDING for retry attempt
        await prisma.payment.updateMany({
          where: {
            id: payment.id,
            gatewayPaymentId: paymentIntent.id,
            status: "FAILED",
          },
          data: { status: "PENDING", failedAt: null, failureReason: null },
        });

        await prisma.booking.updateMany({
          where: { id: booking.id, paymentStatus: "FAILED" },
          data: { paymentStatus: "PENDING" },
        });

        return {
          paymentId: payment.id,
          bookingId: booking.id,
          amount: payment.amount.toFixed(2),
          currency: payment.currency,
          state: "REQUIRES_PAYMENT",
          clientSecret: paymentIntent.client_secret,
        };
      }

      case "processing": {
        return {
          paymentId: payment.id,
          bookingId: booking.id,
          amount: payment.amount.toFixed(2),
          currency: payment.currency,
          state: "PROCESSING",
          clientSecret: null,
        };
      }

      case "succeeded": {
        return {
          paymentId: payment.id,
          bookingId: booking.id,
          amount: payment.amount.toFixed(2),
          currency: payment.currency,
          state: "SUCCEEDED_AWAITING_WEBHOOK",
          clientSecret: null,
        };
      }

      case "requires_capture":
      case "canceled":
      default: {
        throw paymentIntentNotReusableError();
      }
    }
  }

  // If gatewayPaymentId is null (first time calling Stripe for this Payment)
  // Check 23-hour age guard to ensure idempotency key hasn't expired on Stripe's end
  if (Date.now() - payment.createdAt.getTime() > 23 * 60 * 60 * 1000) {
    throw paymentReconciliationRequiredError();
  }

  const paymentIntent = await stripe.paymentIntents.create(
    {
      amount: stripeAmount,
      currency: payment.currency.toLowerCase(),
      automatic_payment_methods: { enabled: true },
      metadata: {
        paymentId: payment.id,
        bookingId: payment.bookingId,
      },
    },
    { idempotencyKey: payment.idempotencyKey! },
  );

  if (!paymentIntent.client_secret) throw paymentIntentInvalidError();

  // Guarded update of gatewayPaymentId
  const updated = await prisma.payment.updateMany({
    where: {
      id: payment.id,
      OR: [
        { gatewayPaymentId: null },
        { gatewayPaymentId: paymentIntent.id },
      ],
    },
    data: { gatewayPaymentId: paymentIntent.id },
  });

  if (updated.count === 0) {
    const current = await prisma.payment.findUnique({
      where: { id: payment.id },
      select: { gatewayPaymentId: true },
    });
    if (current?.gatewayPaymentId !== paymentIntent.id) {
      throw paymentIntentMismatchError();
    }
  }

  return {
    paymentId: payment.id,
    bookingId: booking.id,
    amount: payment.amount.toFixed(2),
    currency: payment.currency,
    state: "REQUIRES_PAYMENT",
    clientSecret: paymentIntent.client_secret,
  };
};

const getPaymentByBookingId = async (
  userId: string,
  bookingId: string,
): Promise<PaymentStatusResponse> => {
  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, userId },
    select: { id: true },
  });

  if (!booking) throw bookingNotFoundError();

  const idempotencyKey = `stripe:deposit:${booking.id}`;
  const payment = await prisma.payment.findUnique({
    where: { idempotencyKey },
    select: publicPaymentProjection,
  });

  return {
    bookingId: booking.id,
    payment: payment ? serializePublicPayment(payment) : null,
  };
};

const processStripeWebhookEvent = async (
  event: Stripe.Event,
): Promise<{ duplicate?: boolean; permanentMismatch?: boolean; success?: boolean }> => {
  if (
    event.type !== "payment_intent.succeeded" &&
    event.type !== "payment_intent.payment_failed"
  ) {
    return { success: true };
  }

  const paymentIntent = event.data.object as Stripe.PaymentIntent;

  return await prisma.$transaction(async (tx) => {
    // Atomic duplicate event gate
    const inserted = await tx.paymentGatewayEvent.createMany({
      data: [
        {
          gateway: "STRIPE",
          externalEventId: event.id,
          eventType: event.type,
          status: "RECEIVED",
        },
      ],
      skipDuplicates: true,
    });

    if (inserted.count === 0) {
      return { duplicate: true };
    }

    const paymentId = paymentIntent.metadata?.paymentId;
    const bookingId = paymentIntent.metadata?.bookingId;

    const payment = paymentId
      ? await tx.payment.findUnique({ where: { id: paymentId } })
      : null;

    // Verify metadata & payment row match
    const isValidMatch =
      Boolean(payment) &&
      payment!.gateway === "STRIPE" &&
      payment!.paymentType === "DEPOSIT" &&
      payment!.bookingId === bookingId &&
      (payment!.gatewayPaymentId === paymentIntent.id ||
        payment!.gatewayPaymentId === null) &&
      paymentIntent.amount === payment!.amount.mul(100).toNumber() &&
      paymentIntent.currency.toUpperCase() === payment!.currency.toUpperCase();

    if (!isValidMatch || !payment) {
      // Quarantine permanent verified mismatch
      await tx.paymentGatewayEvent.update({
        where: {
          gateway_externalEventId: {
            gateway: "STRIPE",
            externalEventId: event.id,
          },
        },
        data: {
          status: "FAILED",
          failureReason: "PERMANENT_METADATA_MISMATCH",
        },
      });
      return { permanentMismatch: true };
    }

    const eventTime = new Date(event.created * 1000);
    const processedAt = new Date();
    const transactionId =
      typeof paymentIntent.latest_charge === "string"
        ? paymentIntent.latest_charge
        : paymentIntent.latest_charge?.id ?? null;

    if (event.type === "payment_intent.succeeded") {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "PAID",
          paidAt: eventTime,
          failedAt: null,
          failureReason: null,
          gatewayPaymentId: paymentIntent.id,
          transactionId,
        },
      });

      await tx.booking.update({
        where: { id: payment.bookingId },
        data: { paymentStatus: "PAID" },
      });
    } else if (event.type === "payment_intent.payment_failed") {
      if (payment.status !== "PAID") {
        const rawCode = paymentIntent.last_payment_error?.code || "unknown_error";
        const rawDeclineCode = paymentIntent.last_payment_error?.decline_code || "";
        const failureReason = `${rawCode}${
          rawDeclineCode ? `_${rawDeclineCode}` : ""
        }`.slice(0, 255);

        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: "FAILED",
            failedAt: eventTime,
            failureReason,
            gatewayPaymentId: paymentIntent.id,
          },
        });

        const paidSibling = await tx.payment.findFirst({
          where: { bookingId: payment.bookingId, status: "PAID" },
        });

        if (!paidSibling) {
          await tx.booking.update({
            where: { id: payment.bookingId },
            data: { paymentStatus: "FAILED" },
          });
        }
      }
    }

    await tx.paymentGatewayEvent.update({
      where: {
        gateway_externalEventId: {
          gateway: "STRIPE",
          externalEventId: event.id,
        },
      },
      data: {
        paymentId: payment.id,
        status: "PROCESSED",
        processedAt,
      },
    });

    return { success: true };
  });
};

export const PaymentService = {
  createPaymentIntent,
  getPaymentByBookingId,
  processStripeWebhookEvent,
};
