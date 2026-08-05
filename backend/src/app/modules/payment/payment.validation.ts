import { z } from "zod";

const createPaymentIntentSchema = z.object({
  body: z.object({
    bookingId: z
      .string()
      .trim()
      .min(1, "Booking ID is required")
      .max(128, "Booking ID is too long"),
  }),
});

const paymentBookingIdSchema = z.object({
  params: z.object({
    bookingId: z
      .string()
      .trim()
      .min(1, "Booking ID is required")
      .max(128, "Booking ID is too long"),
  }),
});

export const PaymentValidation = {
  createPaymentIntentSchema,
  paymentBookingIdSchema,
};
