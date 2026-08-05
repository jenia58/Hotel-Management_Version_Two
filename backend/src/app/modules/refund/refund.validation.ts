import { z } from "zod";

const refundBookingIdSchema = z.object({
  params: z.object({
    bookingId: z
      .string()
      .trim()
      .min(1, "Booking ID is required")
      .max(128, "Booking ID is too long"),
  }),
});

export const RefundValidation = {
  refundBookingIdSchema,
};
