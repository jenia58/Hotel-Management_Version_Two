import { z } from "zod";
import { EmailStatus, EmailTemplate } from "../../../generated/prisma/enums";

export const emailLogListSchema = z.object({
  query: z
    .object({
      page: z
        .string()
        .trim()
        .regex(/^\d+$/)
        .transform((v) => parseInt(v, 10))
        .pipe(z.number().int().min(1).max(1000000))
        .optional(),
      limit: z
        .string()
        .trim()
        .regex(/^\d+$/)
        .transform((v) => parseInt(v, 10))
        .pipe(z.number().int().min(1).max(100))
        .optional(),
      status: z.nativeEnum(EmailStatus).optional(),
      template: z.nativeEnum(EmailTemplate).optional(),
      bookingId: z.string().trim().min(1).max(128).optional(),
      recipient: z.string().trim().max(254).optional(),
      sort: z.enum(["created_desc", "created_asc", "updated_desc"]).optional(),
    })
    .strict(),
});

export const retryEmailSchema = z.object({
  params: z
    .object({
      id: z.string().trim().min(1).max(128),
    })
    .strict(),
  body: z.object({}).strict(),
});

export const NotificationValidation = {
  emailLogListSchema,
  retryEmailSchema,
};
