import { z } from "zod";
import { BookingStatus, PaymentStatus } from "../../../generated/prisma/enums";

const idParamSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, "ID is required")
    .max(128, "ID must not exceed 128 characters"),
});

const bookingIdParamSchema = z.object({
  bookingId: z
    .string()
    .trim()
    .min(1, "Booking ID is required")
    .max(128, "Booking ID must not exceed 128 characters"),
});

const adminQuerySchema = z
  .object({
    page: z
      .string()
      .trim()
      .regex(/^\d+$/, "Page must be a positive integer")
      .transform((val) => parseInt(val, 10))
      .pipe(z.number().int().min(1).max(1000000))
      .optional(),
    limit: z
      .string()
      .trim()
      .regex(/^\d+$/, "Limit must be a positive integer")
      .transform((val) => parseInt(val, 10))
      .pipe(z.number().int().min(1).max(100))
      .optional(),
    bookingStatus: z.nativeEnum(BookingStatus).optional(),
    paymentStatus: z.nativeEnum(PaymentStatus).optional(),
    search: z.string().trim().min(1).max(100).optional(),
    sort: z.enum(["created_desc", "created_asc", "checkin_asc", "checkin_desc"]).optional(),
  })
  .strict();

const adminBookingListSchema = z.object({
  query: adminQuerySchema,
});

const adminBookingDetailSchema = z.object({
  params: idParamSchema,
});

const approveBookingSchema = z.object({
  params: idParamSchema,
  body: z.object({}).strict(),
});

const rejectBookingSchema = z.object({
  params: idParamSchema,
  body: z
    .object({
      reason: z
        .string()
        .trim()
        .min(3, "Reason must be at least 3 characters")
        .max(500, "Reason must not exceed 500 characters"),
    })
    .strict(),
});

export const AdminBookingValidation = {
  adminBookingListSchema,
  adminBookingDetailSchema,
  approveBookingSchema,
  rejectBookingSchema,
};
