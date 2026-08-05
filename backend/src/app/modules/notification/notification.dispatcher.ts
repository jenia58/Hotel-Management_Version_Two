import { prisma } from "../../config/prisma";
import { getMailer } from "../../config/mailer";
import { getSmtpEnv } from "../../config/integration-env";
import { EMAIL_POLICY } from "./notification.constant";
import {
  EmailDeliveryError,
  type BookingEmailContext,
  type EmailDeliveryResult,
  type EmailFailureCode,
} from "./notification.interface";
import { renderBookingEmail } from "./notification.template";
import { logger } from "../../utils/logger";

const pendingEmailIds = new Set<string>();
let dispatcherTimer: NodeJS.Timeout | null = null;
let dispatcherStopping = false;
let activeWorkPromise: Promise<void> | null = null;
let cycleRunning = false;
let rerunRequested = false;

const extractSenderDomain = (senderFrom: string): string | null => {
  const match = /<([^>]+)>/.exec(senderFrom) || /([^\s@]+@[^\s@]+\.[^\s@]+)/.exec(senderFrom);
  const email = match ? match[1] : senderFrom;
  const parts = email.split("@");
  if (parts.length === 2 && parts[1].trim()) {
    return parts[1].trim();
  }
  return null;
};

const classifyEmailError = (error: unknown): EmailFailureCode => {
  if (error instanceof EmailDeliveryError) {
    return error.code;
  }
  const errObj = error as any;
  const codeStr = String(errObj?.code || "").toUpperCase();
  const msgStr = String(errObj?.message || "").toUpperCase();

  if (codeStr === "ETIMEOUT" || msgStr.includes("TIMEOUT")) {
    return "SMTP_TIMEOUT";
  }
  if (codeStr === "EAUTH" || msgStr.includes("AUTH") || errObj?.responseCode === 535) {
    return "SMTP_AUTH_FAILED";
  }
  if (
    codeStr === "ECONNREFUSED" ||
    codeStr === "ESOCKET" ||
    codeStr === "ENOTFOUND" ||
    msgStr.includes("CONNECTION") ||
    msgStr.includes("CONNECT")
  ) {
    return "SMTP_CONNECTION_FAILED";
  }
  if (errObj?.responseCode >= 500 && errObj?.responseCode < 600) {
    if (errObj?.responseCode === 550 || msgStr.includes("RECIPIENT") || msgStr.includes("USER UNKNOWN")) {
      return "SMTP_RECIPIENT_REJECTED";
    }
    return "SMTP_PROVIDER_REJECTED";
  }
  return "SMTP_SEND_FAILED";
};

export const scheduleEmailDelivery = (emailLogId: string): void => {
  if (dispatcherStopping) return;
  pendingEmailIds.add(emailLogId);
  scheduleDispatcherWakeUp();
};

export const deliverEmailLog = async (
  emailLogId: string,
  options: { bypassBackoff: boolean },
): Promise<EmailDeliveryResult> => {
  const now = new Date();
  const leaseCutoff = new Date(now.getTime() - EMAIL_POLICY.claimLeaseMs);

  // 1. Fetch EmailLog
  const emailLog = await prisma.emailLog.findUnique({
    where: { id: emailLogId },
  });

  if (!emailLog) {
    return {
      state: "FAILED",
      emailLogId,
      status: "FAILED",
      attemptCount: 0,
    };
  }

  // 2. Terminal SENT check
  if (emailLog.status === "SENT") {
    return {
      state: "ALREADY_SENT",
      emailLogId: emailLog.id,
      status: "SENT",
      attemptCount: emailLog.attemptCount,
    };
  }

  // 3. Exhaustion & Active Lease check
  if (emailLog.attemptCount >= EMAIL_POLICY.maximumAttempts) {
    if (emailLog.status === "PENDING" && emailLog.updatedAt > leaseCutoff) {
      return {
        state: "ALREADY_CLAIMED",
        emailLogId: emailLog.id,
        status: "PENDING",
        attemptCount: emailLog.attemptCount,
      };
    }
    return {
      state: "FAILED",
      emailLogId: emailLog.id,
      status: emailLog.status,
      attemptCount: emailLog.attemptCount,
    };
  }

  // 4. Backoff & Lease check
  if (!options.bypassBackoff) {
    if (emailLog.status === "PENDING") {
      if (emailLog.attemptCount > 0 && emailLog.updatedAt > leaseCutoff) {
        return {
          state: "ALREADY_CLAIMED",
          emailLogId: emailLog.id,
          status: "PENDING",
          attemptCount: emailLog.attemptCount,
        };
      }
    } else if (emailLog.status === "FAILED") {
      const delayMs = EMAIL_POLICY.retryDelaysMs[emailLog.attemptCount] ?? 5 * 60_000;
      const minEligibleTime = new Date(emailLog.updatedAt.getTime() + delayMs);
      if (now < minEligibleTime) {
        return {
          state: "ALREADY_CLAIMED",
          emailLogId: emailLog.id,
          status: "FAILED",
          attemptCount: emailLog.attemptCount,
        };
      }
    }
  } else {
    // When bypassing backoff, if there's an active lease, respect it
    if (emailLog.status === "PENDING" && emailLog.attemptCount > 0 && emailLog.updatedAt > leaseCutoff) {
      return {
        state: "ALREADY_CLAIMED",
        emailLogId: emailLog.id,
        status: "PENDING",
        attemptCount: emailLog.attemptCount,
      };
    }
  }

  // 5. Strict Chronological Ordering Check
  if (emailLog.bookingId) {
    const earlierActiveLog = await prisma.emailLog.findFirst({
      where: {
        bookingId: emailLog.bookingId,
        OR: [
          { createdAt: { lt: emailLog.createdAt } },
          { createdAt: emailLog.createdAt, id: { lt: emailLog.id } },
        ],
        AND: [
          {
            OR: [
              {
                status: { in: ["PENDING", "FAILED"] },
                attemptCount: { lt: EMAIL_POLICY.maximumAttempts },
              },
              {
                status: "PENDING",
                attemptCount: EMAIL_POLICY.maximumAttempts,
                updatedAt: { gt: leaseCutoff },
              },
            ],
          },
        ],
      },
    });

    if (earlierActiveLog) {
      return {
        state: "EMAIL_DELIVERY_BLOCKED_BY_ORDER",
        emailLogId: emailLog.id,
        status: emailLog.status,
        attemptCount: emailLog.attemptCount,
      };
    }
  }

  // 6. Optimistic Claim
  const claimed = await prisma.emailLog.updateMany({
    where: {
      id: emailLog.id,
      status: emailLog.status,
      attemptCount: emailLog.attemptCount,
      updatedAt: emailLog.updatedAt,
    },
    data: {
      status: "PENDING",
      attemptCount: { increment: 1 },
      failureReason: null,
    },
  });

  if (claimed.count !== 1) {
    return {
      state: "ALREADY_CLAIMED",
      emailLogId: emailLog.id,
      status: emailLog.status,
      attemptCount: emailLog.attemptCount,
    };
  }

  const claimedAttemptCount = emailLog.attemptCount + 1;

  // 7. Render Context and Deliver
  try {
    let context: BookingEmailContext | null = null;
    if (emailLog.bookingId) {
      const booking = await prisma.booking.findUnique({
        where: { id: emailLog.bookingId },
        select: {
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
          cancelledAt: true,
          user: { select: { name: true } },
          room: { select: { roomNumber: true, name: true, type: true } },
          cancellation: {
            select: {
              reason: true,
              cancelledBy: true,
              cancellationTime: true,
              eligibleForRefund: true,
              refundPercentage: true,
              serviceFee: true,
              refundAmount: true,
            },
          },
          refunds: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: {
              amount: true,
              currency: true,
              status: true,
              processedAt: true,
            },
          },
        },
      });

      if (!booking) {
        throw new EmailDeliveryError("EMAIL_CONTEXT_NOT_FOUND");
      }

      context = {
        customerName: booking.user?.name || "Valued Customer",
        booking: {
          id: booking.id,
          checkIn: booking.checkIn,
          checkOut: booking.checkOut,
          numberOfGuests: booking.numberOfGuests,
          numberOfNights: booking.numberOfNights,
          totalAmount: booking.totalAmount,
          depositAmount: booking.depositAmount,
          remainingAmount: booking.remainingAmount,
          currency: booking.currency,
          bookingStatus: booking.bookingStatus,
          paymentStatus: booking.paymentStatus,
          approvedAt: booking.approvedAt,
          cancelledAt: booking.cancelledAt,
        },
        room: {
          roomNumber: booking.room.roomNumber,
          name: booking.room.name,
          type: booking.room.type,
        },
        cancellation: booking.cancellation,
        refund: booking.refunds[0] ?? null,
      };
    }

    if (!context) {
      throw new EmailDeliveryError("EMAIL_CONTEXT_NOT_FOUND");
    }

    const smtpEnv = getSmtpEnv();
    const senderDomain = extractSenderDomain(smtpEnv.EMAIL_SENDER_SMTP_FROM);
    if (!senderDomain) {
      throw new EmailDeliveryError("SMTP_NOT_CONFIGURED");
    }

    const subject = emailLog.subject;
    const rendered = renderBookingEmail(emailLog.template, context);

    const mailer = getMailer();

    const info = await mailer.sendMail({
      from: smtpEnv.EMAIL_SENDER_SMTP_FROM,
      to: emailLog.recipient,
      subject,
      text: rendered.text,
      html: rendered.html,
      messageId: `<${emailLog.id}@${senderDomain}>`,
    });

    await prisma.emailLog.updateMany({
      where: {
        id: emailLog.id,
        status: "PENDING",
        attemptCount: claimedAttemptCount,
      },
      data: {
        status: "SENT",
        providerMessageId: info.messageId || null,
        sentAt: new Date(),
        failureReason: null,
      },
    });

    return {
      state: "SENT",
      emailLogId: emailLog.id,
      status: "SENT",
      attemptCount: claimedAttemptCount,
    };
  } catch (error: unknown) {
    const failureCode = classifyEmailError(error);

    logger.error("Email delivery failed", {
      emailLogId: emailLog.id,
      attemptCount: claimedAttemptCount,
      failureCode,
    });

    await prisma.emailLog.updateMany({
      where: {
        id: emailLog.id,
        status: "PENDING",
        attemptCount: claimedAttemptCount,
      },
      data: {
        status: "FAILED",
        failureReason: failureCode,
      },
    });

    return {
      state: "FAILED",
      emailLogId: emailLog.id,
      status: "FAILED",
      attemptCount: claimedAttemptCount,
    };
  }
};

let wakeUpScheduled = false;

export const scheduleDispatcherWakeUp = (): void => {
  if (dispatcherStopping || wakeUpScheduled) return;
  wakeUpScheduled = true;
  setImmediate(() => {
    wakeUpScheduled = false;
    void runDispatcherCycle();
  });
};

const runDispatcherCycle = async (): Promise<void> => {
  if (dispatcherStopping) return;

  if (cycleRunning) {
    rerunRequested = true;
    return;
  }

  cycleRunning = true;
  rerunRequested = false;

  const currentWork = (async () => {
    try {
      // 1. Process immediate queue
      const idsToProcess = Array.from(pendingEmailIds);
      pendingEmailIds.clear();

      for (const id of idsToProcess) {
        if (dispatcherStopping) break;
        await deliverEmailLog(id, { bypassBackoff: false });
      }

      if (dispatcherStopping) return;

      // 2. Poll DB candidates
      const now = new Date();
      const leaseCutoff = new Date(now.getTime() - EMAIL_POLICY.claimLeaseMs);
      const failDelay1Cutoff = new Date(now.getTime() - EMAIL_POLICY.retryDelaysMs[1]);
      const failDelay2Cutoff = new Date(now.getTime() - EMAIL_POLICY.retryDelaysMs[2]);

      const candidates = await prisma.emailLog.findMany({
        where: {
          OR: [
            { status: "PENDING", attemptCount: 0 },
            { status: "PENDING", attemptCount: { in: [1, 2] }, updatedAt: { lte: leaseCutoff } },
            { status: "FAILED", attemptCount: 1, updatedAt: { lte: failDelay1Cutoff } },
            { status: "FAILED", attemptCount: 2, updatedAt: { lte: failDelay2Cutoff } },
          ],
        },
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        take: EMAIL_POLICY.dispatcherBatchSize,
        select: { id: true },
      });

      // Concurrent execution pool
      const queue = candidates.map((c) => c.id);
      const concurrency = EMAIL_POLICY.deliveryConcurrency;
      const workers = Array.from({ length: concurrency }).map(async () => {
        while (queue.length > 0 && !dispatcherStopping) {
          const id = queue.shift();
          if (id) {
            await deliverEmailLog(id, { bypassBackoff: false });
          }
        }
      });

      await Promise.all(workers);
    } catch (error: unknown) {
      logger.error("Error during dispatcher cycle", { failureCode: "SMTP_SEND_FAILED" });
    } finally {
      cycleRunning = false;
      if (rerunRequested && !dispatcherStopping) {
        scheduleDispatcherWakeUp();
      }
    }
  })();

  activeWorkPromise = currentWork;
  await currentWork;
  if (activeWorkPromise === currentWork) {
    activeWorkPromise = null;
  }
};

export const startEmailDispatcher = (): void => {
  dispatcherStopping = false;
  if (dispatcherTimer) clearInterval(dispatcherTimer);
  dispatcherTimer = setInterval(() => {
    scheduleDispatcherWakeUp();
  }, EMAIL_POLICY.dispatcherIntervalMs);
  dispatcherTimer.unref();

  scheduleDispatcherWakeUp();
};

export const stopEmailDispatcher = async (options?: { timeoutMs?: number }): Promise<void> => {
  dispatcherStopping = true;
  if (dispatcherTimer) {
    clearInterval(dispatcherTimer);
    dispatcherTimer = null;
  }

  const timeoutMs = options?.timeoutMs ?? 35_000;
  if (activeWorkPromise) {
    const timeoutPromise = new Promise<void>((resolve) => setTimeout(resolve, timeoutMs));
    await Promise.race([activeWorkPromise, timeoutPromise]);
  }
};
