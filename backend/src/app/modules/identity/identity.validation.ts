import { z } from "zod";

export const updateIdentitySchema = z
  .object({
    nidHolderName: z.string().trim().min(2).max(100),
    nidNumber: z.string().trim().regex(/^\d{10,17}$/, {
      message: "NID number must contain 10 to 17 digits",
    }),
  })
  .strict();

export type UpdateIdentityRequest = z.infer<typeof updateIdentitySchema>;
