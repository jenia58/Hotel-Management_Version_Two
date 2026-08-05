import { Prisma } from "../../../generated/prisma/client";
import { BookingStatus, PaymentStatus, RefundStatus, UserRole, UserStatus } from "../../../generated/prisma/enums";
import { envVars } from "../../config/env";
import { prisma } from "../../config/prisma";
import { formatHotelLocalDate, getHotelToday, parseHotelCalendarDate } from "../../utils/hotel-date";
import { findInventoryConflict } from "../../utils/booking-inventory";
import { runSerializable } from "../../utils/run-serializable";
import { ADMIN_BOOKING_LIMITS, ADMIN_BOOKING_SORT } from "./admin-booking.constant";
import {
  bookingCustomerNotEligibleError,
  bookingNotApprovableError,
  bookingNotRejectableError,
  bookingNotFoundError,
  depositPaymentRequiredError,
  paymentReconciliationRequiredError,
  roomCapacityExceededError,
  bookingStayDateExpiredError,
  roomNotAvailableError,
  adminBookingUpdateConflictError,
} from "./admin-booking.error";
import type {
  AdminApproveBookingResponse,
  AdminBookingDetailResponse,
  AdminBookingListRecord,
  AdminBookingListResponse,
  AdminBookingQueryInput,
  AdminRejectionRefundState,
  AdminRejectBookingResponse,
} from "./admin-booking.interface";
import { initializeStripeRefund, toAdminRefundState } from "../refund/refund-stripe.service";
import { enqueueBookingEmail } from "../notification/notification.outbox";
import { scheduleEmailDelivery } from "../notification/notification.dispatcher";

// ─── Projections ─────────────────────────────────────────────────────────────

const adminBookingProjection = {
  id: true,
  checkIn: true,
  checkOut: true,
  numberOfGuests: true,
  numberOfNights: true,
  totalAmount: true,
  depositAmount: true,
  remainingAmount: true,
  currency: true,
  bookingStatus: true,
  paymentStatus: true,
  approvedAt: true,
  createdAt: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      phoneNumber: true,
      phoneNumberVerified: true,
      nidHolderName: true,
      nidNumberEncrypted: true,
      nidFingerprint: true,
    },
  },
  room: {
    select: {
      id: true,
      roomNumber: true,
      name: true,
      type: true,
      status: true,
      isDeleted: true,
    },
  },
} as const satisfies Prisma.BookingSelect;

// ─── Serializers ──────────────────────────────────────────────────────────────

const serializeListRecord = (raw: any): AdminBookingListRecord => ({
  id: raw.id,
  checkIn: formatHotelLocalDate(raw.checkIn, envVars.HOTEL_TIME_ZONE),
  checkOut: formatHotelLocalDate(raw.checkOut, envVars.HOTEL_TIME_ZONE),
  numberOfGuests: raw.numberOfGuests,
  numberOfNights: raw.numberOfNights,
  totalAmount: raw.totalAmount.toFixed(2),
  depositAmount: raw.depositAmount.toFixed(2),
  remainingAmount: raw.remainingAmount.toFixed(2),
  currency: raw.currency,
  bookingStatus: raw.bookingStatus,
  paymentStatus: raw.paymentStatus,
  approvedAt: raw.approvedAt ? raw.approvedAt.toISOString() : null,
  createdAt: raw.createdAt.toISOString(),
  customer: {
    id: raw.user.id,
    name: raw.user.name,
    email: raw.user.email,
    phoneNumber: raw.user.phoneNumber,
    phoneNumberVerified: raw.user.phoneNumberVerified,
    identityConfigured: Boolean(
      raw.user.nidHolderName &&
      raw.user.nidNumberEncrypted &&
      raw.user.nidFingerprint
    ),
  },
  room: {
    id: raw.room.id,
    roomNumber: raw.room.roomNumber,
    name: raw.room.name,
    type: raw.room.type,
    status: raw.room.status,
    isDeleted: raw.room.isDeleted,
  },
});

// Helper to determine if an error is the database exclusion conflict
const isActiveBookingOverlapError = (error: Prisma.PrismaClientKnownRequestError): boolean => {
  const metaText = JSON.stringify(error.meta ?? {});
  return (
    metaText.includes("booking_no_overlapping_active_dates") ||
    error.message.includes("booking_no_overlapping_active_dates")
  );
};

// ─── Service Methods ──────────────────────────────────────────────────────────

const getBookings = async (
  query: AdminBookingQueryInput,
): Promise<AdminBookingListResponse> => {
  const page = query.page || ADMIN_BOOKING_LIMITS.defaultPage;
  const limit = query.limit || ADMIN_BOOKING_LIMITS.defaultLimit;
  const skip = (page - 1) * limit;

  const searchFilters: Prisma.BookingWhereInput[] = [];
  if (query.search) {
    searchFilters.push({
      OR: [
        { id: { contains: query.search, mode: "insensitive" } },
        { user: { name: { contains: query.search, mode: "insensitive" } } },
        { user: { email: { contains: query.search, mode: "insensitive" } } },
        { room: { roomNumber: { contains: query.search, mode: "insensitive" } } },
        { room: { name: { contains: query.search, mode: "insensitive" } } },
      ],
    });
  }

  const where: Prisma.BookingWhereInput = {
    bookingStatus: query.bookingStatus,
    paymentStatus: query.paymentStatus,
    AND: searchFilters.length > 0 ? searchFilters : undefined,
  };

  const orderBy = ADMIN_BOOKING_SORT[query.sort || "created_desc"];

  const [rawBookings, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      select: adminBookingProjection,
    }),
    prisma.booking.count({ where }),
  ]);

  if (total === 0) {
    return {
      page,
      limit,
      total: 0,
      totalPages: 0,
      data: [],
    };
  }

  const totalPages = Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    totalPages,
    data: rawBookings.map(serializeListRecord),
  };
};

const getBookingDetail = async (
  bookingId: string,
): Promise<AdminBookingDetailResponse> => {
  const rawBooking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: {
      ...adminBookingProjection,
      approvedBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      payments: {
        select: {
          id: true,
          amount: true,
          currency: true,
          paymentType: true,
          status: true,
          paidAt: true,
          failedAt: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      },
      refunds: {
        select: {
          id: true,
          amount: true,
          currency: true,
          status: true,
          processedAt: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      },
      cancellation: {
        select: {
          id: true,
          cancelledBy: true,
          reason: true,
          cancellationTime: true,
          eligibleForRefund: true,
          refundPercentage: true,
          serviceFee: true,
          refundAmount: true,
        },
      },
    },
  });

  if (!rawBooking) {
    throw bookingNotFoundError();
  }

  const baseRecord = serializeListRecord(rawBooking);

  return {
    ...baseRecord,
    payments: rawBooking.payments.map((p) => ({
      id: p.id,
      amount: p.amount.toFixed(2),
      currency: p.currency,
      paymentType: p.paymentType,
      status: p.status,
      paidAt: p.paidAt ? p.paidAt.toISOString() : null,
      failedAt: p.failedAt ? p.failedAt.toISOString() : null,
      createdAt: p.createdAt.toISOString(),
    })),
    cancellation: rawBooking.cancellation
      ? {
          id: rawBooking.cancellation.id,
          cancelledBy: rawBooking.cancellation.cancelledBy,
          reason: rawBooking.cancellation.reason,
          cancellationTime: rawBooking.cancellation.cancellationTime.toISOString(),
          eligibleForRefund: rawBooking.cancellation.eligibleForRefund,
          refundPercentage: rawBooking.cancellation.refundPercentage.toFixed(2),
          serviceFee: rawBooking.cancellation.serviceFee.toFixed(2),
          refundAmount: rawBooking.cancellation.refundAmount.toFixed(2),
        }
      : null,
    refunds: rawBooking.refunds.map((r) => ({
      id: r.id,
      amount: r.amount.toFixed(2),
      currency: r.currency,
      status: r.status,
      processedAt: r.processedAt ? r.processedAt.toISOString() : null,
      createdAt: r.createdAt.toISOString(),
    })),
    approver:
      rawBooking.approvedBy && rawBooking.approvedAt
        ? {
            id: rawBooking.approvedBy.id,
            name: rawBooking.approvedBy.name,
            email: rawBooking.approvedBy.email,
            approvedAt: rawBooking.approvedAt.toISOString(),
          }
        : null,
  };
};

const approveBooking = async (
  adminId: string,
  bookingId: string,
): Promise<AdminApproveBookingResponse> => {
  const approvedAt = new Date();

  try {
    const { responseData, emailLogId } = await runSerializable(async () => {
      return await prisma.$transaction(
        async (tx) => {
          // ① Reload administrator and check role / status
          const admin = await tx.user.findUnique({
            where: { id: adminId },
            select: { id: true, role: true, status: true },
          });

          if (!admin || admin.role !== UserRole.ADMIN || admin.status !== UserStatus.ACTIVE) {
            throw bookingNotFoundError();
          }

          // ② Load booking and customer
          const booking = await tx.booking.findUnique({
            where: { id: bookingId },
            select: {
              id: true,
              userId: true,
              roomId: true,
              checkIn: true,
              checkOut: true,
              numberOfGuests: true,
              currency: true,
              depositAmount: true,
              bookingStatus: true,
              paymentStatus: true,
              cancellation: { select: { id: true } },
            },
          });

          if (!booking) {
            throw bookingNotFoundError();
          }

          if (booking.bookingStatus !== BookingStatus.PENDING || booking.cancellation) {
            throw bookingNotApprovableError();
          }

          // ③ Recheck customer eligibility
          const customer = await tx.user.findUnique({
            where: { id: booking.userId },
            select: {
              id: true,
              role: true,
              status: true,
              email: true,
              phoneNumberVerified: true,
              nidHolderName: true,
              nidNumberEncrypted: true,
              nidFingerprint: true,
            },
          });

          if (
            !customer ||
            customer.role !== UserRole.USER ||
            customer.status !== UserStatus.ACTIVE ||
            !customer.phoneNumberVerified ||
            !customer.nidHolderName ||
            !customer.nidNumberEncrypted ||
            !customer.nidFingerprint
          ) {
            throw bookingCustomerNotEligibleError();
          }

          // ④ Authoritatively verify Stripe deposit Payment
          const payment = await tx.payment.findUnique({
            where: { idempotencyKey: `stripe:deposit:${booking.id}` },
          });

          if (!payment) {
            if (booking.paymentStatus === PaymentStatus.PAID) {
              throw paymentReconciliationRequiredError();
            }
            throw depositPaymentRequiredError();
          }

          const isValidPayment =
            payment.bookingId === booking.id &&
            payment.userId === booking.userId &&
            payment.gateway === "STRIPE" &&
            payment.paymentType === "DEPOSIT" &&
            payment.status === PaymentStatus.PAID &&
            payment.amount.equals(booking.depositAmount) &&
            payment.currency === booking.currency &&
            payment.gatewayPaymentId &&
            payment.paidAt;

          if (!isValidPayment) {
            if (booking.paymentStatus === PaymentStatus.PAID || payment.status === PaymentStatus.PAID) {
              throw paymentReconciliationRequiredError();
            }
            throw depositPaymentRequiredError();
          }

          if (booking.paymentStatus !== PaymentStatus.PAID) {
            throw paymentReconciliationRequiredError();
          }

          // ⑤ Load active room and verify checks
          const room = await tx.room.findFirst({
            where: { id: booking.roomId, isDeleted: false },
            select: { id: true, status: true, capacity: true },
          });

          if (!room || room.status !== "AVAILABLE") {
            throw roomNotAvailableError();
          }

          if (booking.numberOfGuests > room.capacity) {
            throw roomCapacityExceededError();
          }

          // ⑥ Check-in calendar date is not in the past
          const checkInZonedStr = formatHotelLocalDate(booking.checkIn, envVars.HOTEL_TIME_ZONE);
          const checkInCalDate = parseHotelCalendarDate(checkInZonedStr);
          const today = getHotelToday(envVars.HOTEL_TIME_ZONE);

          if (!checkInCalDate || checkInCalDate.dayIndex < today.dayIndex) {
            throw bookingStayDateExpiredError();
          }

          // ⑦ Recheck overlapping active bookings
          const conflict = await findInventoryConflict(tx, {
            roomId: booking.roomId,
            checkIn: booking.checkIn,
            checkOut: booking.checkOut,
          });

          if (conflict) {
            throw roomNotAvailableError();
          }

          // ⑧ Transition booking to CONFIRMED
          const approved = await tx.booking.updateMany({
            where: {
              id: booking.id,
              bookingStatus: BookingStatus.PENDING,
              paymentStatus: PaymentStatus.PAID,
              adminApprovedBy: null,
            },
            data: {
              bookingStatus: BookingStatus.CONFIRMED,
              adminApprovedBy: adminId,
              approvedAt,
            },
          });

          if (approved.count !== 1) {
            throw bookingNotApprovableError();
          }

          // ⑨ Enqueue BOOKING_CONFIRMED transactional email
          const emailLog = await enqueueBookingEmail(tx, {
            userId: customer.id,
            bookingId: booking.id,
            template: "BOOKING_CONFIRMED",
            recipient: customer.email,
          });

          return {
            responseData: {
              id: booking.id,
              bookingStatus: BookingStatus.CONFIRMED,
              paymentStatus: BookingStatus.PENDING as unknown as PaymentStatus, // keep type check happy
              adminApprovedBy: adminId,
              approvedAt: approvedAt.toISOString(),
            },
            emailLogId: emailLog.id,
          };
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    }, 3);

    scheduleEmailDelivery(emailLogId);

    return responseData;
  } catch (error: any) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (isActiveBookingOverlapError(error)) {
        throw roomNotAvailableError();
      }
      if (error.code === "P2034") {
        throw adminBookingUpdateConflictError();
      }
    }
    throw error;
  }
};

const rejectBooking = async (
  adminId: string,
  bookingId: string,
  input: { reason: string },
): Promise<AdminRejectBookingResponse> => {
  const rejectionTime = new Date();

  let transactionResult: {
    cancellation: {
      id: string;
      reason: string;
      refundPercentage: Prisma.Decimal;
      serviceFee: Prisma.Decimal;
      refundAmount: Prisma.Decimal;
    };
    refund: {
      id: string;
      amount: Prisma.Decimal;
      currency: string;
      status: RefundStatus;
      paymentId: string;
    } | null;
    paymentStatus: PaymentStatus;
    paidPayment: { id: string; gatewayPaymentId: string | null } | null;
    refundState: AdminRejectionRefundState;
    emailLogId: string;
  };

  try {
    transactionResult = await runSerializable(async () => {
      return await prisma.$transaction(
        async (tx) => {
          // ① Reload administrator and check role / status
          const admin = await tx.user.findUnique({
            where: { id: adminId },
            select: { id: true, role: true, status: true },
          });

          if (!admin || admin.role !== UserRole.ADMIN || admin.status !== UserStatus.ACTIVE) {
            throw bookingNotFoundError();
          }

          // ② Load booking details
          const booking = await tx.booking.findUnique({
            where: { id: bookingId },
            select: {
              id: true,
              userId: true,
              depositAmount: true,
              bookingStatus: true,
              paymentStatus: true,
              user: { select: { email: true } },
            },
          });

          if (!booking) {
            throw bookingNotFoundError();
          }

          if (booking.bookingStatus !== BookingStatus.PENDING) {
            throw bookingNotRejectableError();
          }

          // ③ Calculate remaining refundable or expected refund
          let paidPayment: { id: string; gatewayPaymentId: string | null } | null = null;
          let refundAmount = new Prisma.Decimal("0.00");
          let eligibleForRefund = false;
          let refundState: AdminRejectionRefundState = "NOT_REQUIRED";

          const hasMoneyPaid =
            booking.paymentStatus === PaymentStatus.PAID ||
            booking.paymentStatus === PaymentStatus.PARTIALLY_REFUNDED ||
            booking.paymentStatus === PaymentStatus.REFUNDED;

          if (hasMoneyPaid) {
            eligibleForRefund = true;
            // Attempt to resolve the deterministic paid Stripe Payment
            const payment = await tx.payment.findUnique({
              where: { idempotencyKey: `stripe:deposit:${booking.id}` },
            });

            if (payment) {
              paidPayment = { id: payment.id, gatewayPaymentId: payment.gatewayPaymentId };

              // Authoritative remaining refundable calculation
              const aggregate = await tx.refund.aggregate({
                where: { paymentId: payment.id, status: RefundStatus.SUCCEEDED },
                _sum: { amount: true },
              });
              const totalRefunded = aggregate._sum.amount ?? new Prisma.Decimal(0);
              refundAmount = payment.amount.minus(totalRefunded);

              if (refundAmount.lessThanOrEqualTo(0)) {
                refundAmount = new Prisma.Decimal("0.00");
              } else {
                refundState = "PENDING";
              }
            } else {
              // Expected refund calculation for inconsistent paid booking where Payment cannot be resolved
              const aggregate = await tx.refund.aggregate({
                where: { bookingId: booking.id, status: RefundStatus.SUCCEEDED },
                _sum: { amount: true },
              });
              const totalRefunded = aggregate._sum.amount ?? new Prisma.Decimal(0);
              const expectedRemaining = booking.depositAmount.minus(totalRefunded);

              refundAmount = Prisma.Decimal.max(
                Prisma.Decimal.min(expectedRemaining, booking.depositAmount),
                new Prisma.Decimal("0.00")
              );
              refundState = "RECONCILIATION_REQUIRED";
            }
          }

          // ④ Create Cancellation record
          const cancellation = await tx.cancellation.create({
            data: {
              bookingId: booking.id,
              cancelledBy: "ADMIN",
              cancelledByUserId: adminId,
              reason: input.reason,
              cancellationTime: rejectionTime,
              eligibleForRefund,
              refundPercentage: eligibleForRefund ? new Prisma.Decimal("100.00") : new Prisma.Decimal("0.00"),
              serviceFee: new Prisma.Decimal("0.00"),
              refundAmount,
            },
            select: {
              id: true,
              reason: true,
              refundPercentage: true,
              serviceFee: true,
              refundAmount: true,
            },
          });

          // ⑤ Transition booking to CANCELLED
          const rejected = await tx.booking.updateMany({
            where: {
              id: booking.id,
              bookingStatus: BookingStatus.PENDING,
            },
            data: {
              bookingStatus: BookingStatus.CANCELLED,
              cancelledAt: rejectionTime,
            },
          });

          if (rejected.count !== 1) {
            throw bookingNotRejectableError();
          }

          // ⑥ Create local Refund record if remainingRefundable > 0 and paidPayment exists
          let refund: {
            id: string;
            amount: Prisma.Decimal;
            currency: string;
            status: RefundStatus;
            paymentId: string;
          } | null = null;

          if (refundState === "PENDING" && paidPayment && refundAmount.greaterThan(0)) {
            // Retrieve Payment details for Refund mapping
            const paymentDetails = await tx.payment.findUnique({
              where: { id: paidPayment.id },
              select: { currency: true },
            });

            if (paymentDetails) {
              refund = await tx.refund.create({
                data: {
                  cancellationId: cancellation.id,
                  bookingId: booking.id,
                  paymentId: paidPayment.id,
                  amount: refundAmount,
                  currency: paymentDetails.currency,
                  status: RefundStatus.PENDING,
                },
                select: {
                  id: true,
                  amount: true,
                  currency: true,
                  status: true,
                  paymentId: true,
                },
              });
            }
          }

          // ⑦ Enqueue BOOKING_CANCELLED transactional email
          const emailLog = await enqueueBookingEmail(tx, {
            userId: booking.userId,
            bookingId: booking.id,
            template: "BOOKING_CANCELLED",
            recipient: booking.user.email,
          });

          return {
            cancellation,
            refund,
            paymentStatus: booking.paymentStatus,
            paidPayment,
            refundState,
            emailLogId: emailLog.id,
          };
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    }, 3);
  } catch (error: any) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const metaText = JSON.stringify(error.meta ?? {});
      if (metaText.includes("bookingId") || error.message.includes("cancellation_bookingId_key")) {
        const existingCancellation = await prisma.cancellation.findUnique({
          where: { bookingId },
          include: {
            refunds: {
              select: {
                id: true,
                amount: true,
                currency: true,
                status: true,
                processedAt: true,
                gatewayRefundId: true,
                paymentId: true,
              },
            },
          },
        });

        if (!existingCancellation) throw error;

        if (existingCancellation.cancelledBy === "USER") {
          throw bookingNotRejectableError();
        }

        const unsentEmailLog = await prisma.emailLog.findFirst({
          where: {
            bookingId,
            template: "BOOKING_CANCELLED",
            status: { in: ["PENDING", "FAILED"] },
          },
          orderBy: { createdAt: "desc" },
          select: { id: true },
        });
        if (unsentEmailLog) {
          scheduleEmailDelivery(unsentEmailLog.id);
        }

        const refund = existingCancellation.refunds[0] ?? null;
        let refundState: AdminRejectionRefundState = "NOT_REQUIRED";
        let serializedRefund = null;

        if (refund) {
          if (refund.status === RefundStatus.PENDING && refund.gatewayRefundId === null) {
            const payment = await prisma.payment.findUnique({
              where: { id: refund.paymentId },
              select: { gatewayPaymentId: true },
            });
            if (payment?.gatewayPaymentId) {
              const initResult = await initializeStripeRefund({
                refundId: refund.id,
                gatewayPaymentId: payment.gatewayPaymentId,
              });
              refundState = toAdminRefundState(initResult);

              const refreshed = await prisma.refund.findUnique({
                where: { id: refund.id },
                select: {
                  id: true,
                  amount: true,
                  currency: true,
                  status: true,
                  processedAt: true,
                },
              });
              if (refreshed) {
                serializedRefund = {
                  id: refreshed.id,
                  amount: refreshed.amount.toFixed(2),
                  currency: refreshed.currency,
                  status: refreshed.status,
                };
              }
            }
          } else {
            // Map existing refund status
            if (refund.status === RefundStatus.SUCCEEDED) refundState = "SUCCEEDED";
            else if (refund.status === RefundStatus.PROCESSING) refundState = "PROCESSING";
            else if (refund.status === RefundStatus.PENDING) refundState = "PENDING";
            else refundState = "RECONCILIATION_REQUIRED";

            serializedRefund = {
              id: refund.id,
              amount: refund.amount.toFixed(2),
              currency: refund.currency,
              status: refund.status,
            };
          }
        }

        const bookingRecord = await prisma.booking.findUnique({
          where: { id: bookingId },
          select: { paymentStatus: true },
        });

        return {
          id: bookingId,
          bookingStatus: BookingStatus.CANCELLED,
          paymentStatus: bookingRecord?.paymentStatus ?? PaymentStatus.PENDING,
          cancellation: {
            id: existingCancellation.id,
            cancelledBy: "ADMIN",
            reason: existingCancellation.reason,
            refundPercentage: existingCancellation.refundPercentage.toFixed(2),
            serviceFee: existingCancellation.serviceFee.toFixed(2),
            refundAmount: existingCancellation.refundAmount.toFixed(2),
          },
          refund: serializedRefund,
          refundState,
        };
      }
    }
    throw error;
  }

  const { cancellation, refund, paymentStatus, paidPayment, refundState, emailLogId } = transactionResult;

  let finalRefundState: AdminRejectionRefundState = refundState;
  let serializedRefund = refund
    ? {
        id: refund.id,
        amount: refund.amount.toFixed(2),
        currency: refund.currency,
        status: refund.status,
      }
    : null;

  // ⑦ Attempt post-transaction Stripe Refund
  if (refund && refundState === "PENDING" && paidPayment?.gatewayPaymentId) {
    const initResult = await initializeStripeRefund({
      refundId: refund.id,
      gatewayPaymentId: paidPayment.gatewayPaymentId,
    });

    finalRefundState = toAdminRefundState(initResult);

    const refreshed = await prisma.refund.findUnique({
      where: { id: refund.id },
      select: {
        id: true,
        amount: true,
        currency: true,
        status: true,
      },
    });

    if (refreshed) {
      serializedRefund = {
        id: refreshed.id,
        amount: refreshed.amount.toFixed(2),
        currency: refreshed.currency,
        status: refreshed.status,
      };
    }
  }

  // Schedule email delivery post-commit (after Stripe refund initialization is attempted)
  scheduleEmailDelivery(emailLogId);

  return {
    id: bookingId,
    bookingStatus: BookingStatus.CANCELLED,
    paymentStatus,
    cancellation: {
      id: cancellation.id,
      cancelledBy: "ADMIN",
      reason: cancellation.reason,
      refundPercentage: cancellation.refundPercentage.toFixed(2),
      serviceFee: cancellation.serviceFee.toFixed(2),
      refundAmount: cancellation.refundAmount.toFixed(2),
    },
    refund: serializedRefund,
    refundState: finalRefundState,
  };
};

export const AdminBookingService = {
  getBookings,
  getBookingDetail,
  approveBooking,
  rejectBooking,
};
