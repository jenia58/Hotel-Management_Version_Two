import type { Prisma } from "../../../generated/prisma/client";
import { prisma } from "../../config/prisma";
import { EMAIL_POLICY } from "./notification.constant";
import { deliverEmailLog } from "./notification.dispatcher";
import { emailLogNotFoundError, emailRetryExhaustedError } from "./notification.error";
import type {
  AdminEmailLogQueryInput,
  EmailDeliveryResult,
} from "./notification.interface";

const getEmailLogs = async (query: AdminEmailLogQueryInput) => {
  const page = query.page || 1;
  const limit = query.limit || 20;
  const skip = (page - 1) * limit;

  const where: Prisma.EmailLogWhereInput = {
    status: query.status,
    template: query.template,
    bookingId: query.bookingId,
    recipient: query.recipient ? { contains: query.recipient, mode: "insensitive" } : undefined,
  };

  let orderBy: Prisma.EmailLogOrderByWithRelationInput | Prisma.EmailLogOrderByWithRelationInput[] =
    [{ createdAt: "desc" }, { id: "desc" }];

  if (query.sort === "created_asc") {
    orderBy = [{ createdAt: "asc" }, { id: "asc" }];
  } else if (query.sort === "updated_desc") {
    orderBy = [{ updatedAt: "desc" }, { id: "desc" }];
  }

  const [rawLogs, total] = await Promise.all([
    prisma.emailLog.findMany({
      where,
      orderBy,
      skip,
      take: limit,
    }),
    prisma.emailLog.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    totalPages,
    data: rawLogs.map((log) => ({
      id: log.id,
      userId: log.userId,
      bookingId: log.bookingId,
      template: log.template,
      recipient: log.recipient,
      subject: log.subject,
      status: log.status,
      providerMessageId: log.providerMessageId,
      failureReason: log.failureReason,
      attemptCount: log.attemptCount,
      sentAt: log.sentAt ? log.sentAt.toISOString() : null,
      createdAt: log.createdAt.toISOString(),
      updatedAt: log.updatedAt.toISOString(),
    })),
  };
};

const retryEmail = async (emailLogId: string): Promise<EmailDeliveryResult> => {
  const emailLog = await prisma.emailLog.findUnique({
    where: { id: emailLogId },
  });

  if (!emailLog) {
    throw emailLogNotFoundError();
  }

  const now = new Date();
  const leaseCutoff = new Date(now.getTime() - EMAIL_POLICY.claimLeaseMs);

  if (emailLog.attemptCount >= EMAIL_POLICY.maximumAttempts) {
    // If it's PENDING with an active lease, we don't consider it exhausted yet
    const isActiveLease = emailLog.status === "PENDING" && emailLog.updatedAt > leaseCutoff;
    if (!isActiveLease) {
      throw emailRetryExhaustedError();
    }
  }

  const result = await deliverEmailLog(emailLogId, { bypassBackoff: true });
  return result;
};

export const NotificationService = {
  getEmailLogs,
  retryEmail,
};
