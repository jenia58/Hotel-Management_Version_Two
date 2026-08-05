import { Prisma } from "../../../generated/prisma/client";
import { EmailTemplate } from "../../../generated/prisma/enums";
import { buildBookingEmailSubject } from "./notification.template";

export interface EnqueueBookingEmailInput {
  userId: string;
  bookingId: string;
  template: EmailTemplate;
  recipient: string;
}

export const enqueueBookingEmail = async (
  client: Pick<Prisma.TransactionClient, "emailLog">,
  input: EnqueueBookingEmailInput,
) => {
  const subject = buildBookingEmailSubject(input.template, input.bookingId);
  return await client.emailLog.create({
    data: {
      userId: input.userId,
      bookingId: input.bookingId,
      template: input.template,
      recipient: input.recipient,
      subject,
      status: "PENDING",
      attemptCount: 0,
    },
    select: {
      id: true,
    },
  });
};
