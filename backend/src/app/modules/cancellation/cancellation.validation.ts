import { z } from "zod";

const cancelBookingSchema = z.object({
  params: z.object({
    id: z.string().trim().min(1).max(128),
  }),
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

export const CancellationValidation = {
  cancelBookingSchema,
};
