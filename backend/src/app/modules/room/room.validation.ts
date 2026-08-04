import { Prisma } from "../../../generated/prisma/client";
import { z } from "zod";
import {
  ADMIN_WRITABLE_ROOM_STATUSES,
  PUBLIC_ROOM_SORT_VALUES,
  ROOM_LIMITS,
  ROOM_STATUSES,
} from "./room.constant";

const roomNumberSchema = z
  .string()
  .trim()
  .min(1)
  .max(30)
  .transform((value) => value.toUpperCase());

const roomNameSchema = z.string().trim().min(2).max(120);
const roomTypeSchema = z.string().trim().min(2).max(50);
const roomDescriptionSchema = z
  .string()
  .trim()
  .min(1)
  .max(ROOM_LIMITS.maxDescriptionLength);

const roomPriceSchema = z
  .string()
  .trim()
  .regex(/^\d{1,10}(?:\.\d{1,2})?$/, {
    message: "Price must be a positive decimal with up to two decimal places",
  })
  .refine((value) => new Prisma.Decimal(value).greaterThan(0), {
    message: "Price must be greater than zero",
  });

const currencySchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z]{3}$/, "Currency must contain exactly three letters")
  .transform((value) => value.toUpperCase());

const capacitySchema = z.number().int().min(1).max(ROOM_LIMITS.maxCapacity);
const bedsSchema = z.number().int().min(1).max(ROOM_LIMITS.maxBeds);

const amenitiesSchema = z
  .array(
    z
      .string()
      .trim()
      .min(1, "Amenities cannot contain empty values")
      .max(ROOM_LIMITS.maxAmenityLength),
  )
  .max(ROOM_LIMITS.maxAmenities)
  .transform((amenities) => {
    const seen = new Set<string>();
    return amenities.filter((amenity) => {
      const key = amenity.toLowerCase().replace(/[\s-]+/g, "");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  });

const adminWritableRoomStatusSchema = z.enum(ADMIN_WRITABLE_ROOM_STATUSES);

const writableRoomFields = {
  roomNumber: roomNumberSchema,
  name: roomNameSchema,
  type: roomTypeSchema,
  description: roomDescriptionSchema,
  pricePerNight: roomPriceSchema,
  currency: currencySchema,
  capacity: capacitySchema,
  beds: bedsSchema,
  amenities: amenitiesSchema,
  status: adminWritableRoomStatusSchema,
};

export const createRoomSchema = z
  .object({
    ...writableRoomFields,
    status: adminWritableRoomStatusSchema.default("AVAILABLE"),
  })
  .strict();

export const updateRoomSchema = z
  .object(writableRoomFields)
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one room field must be provided",
  });

export const positiveIntegerString = (maximum: number, label: string) =>
  z
    .string()
    .regex(/^[1-9]\d*$/, `${label} must be a positive integer`)
    .refine((value) => {
      const parsed = Number(value);
      return Number.isSafeInteger(parsed) && parsed <= maximum;
    }, `${label} is outside the supported range`);

export const roomListQuerySchema = z
  .object({
    page: positiveIntegerString(ROOM_LIMITS.maxPage, "Page").default("1"),
    limit: positiveIntegerString(ROOM_LIMITS.maxPageSize, "Limit").default(
      "20",
    ),
    status: z.enum(ROOM_STATUSES).optional(),
    isDeleted: z.enum(["true", "false"]).default("false"),
    search: z.string().trim().min(1).max(120).optional(),
  })
  .strict()
  .transform((query, context) => {
    const page = Number(query.page);
    const limit = Number(query.limit);
    const skip = (page - 1) * limit;

    if (!Number.isSafeInteger(skip)) {
      context.addIssue({
        code: "custom",
        path: ["page"],
        message: "Pagination is outside the supported range",
      });
      return z.NEVER;
    }

    return {
      page,
      limit,
      skip,
      status: query.status,
      isDeleted: query.isDeleted === "true",
      search: query.search,
    };
  });

export const publicRoomListQuerySchema = z
  .object({
    page: positiveIntegerString(ROOM_LIMITS.maxPage, "Page").default("1"),
    limit: positiveIntegerString(ROOM_LIMITS.maxPageSize, "Limit").default(
      "20",
    ),
    sort: z.enum(PUBLIC_ROOM_SORT_VALUES).default("price_asc"),
  })
  .strict()
  .transform((query, context) => {
    const page = Number(query.page);
    const limit = Number(query.limit);
    const skip = (page - 1) * limit;

    if (!Number.isSafeInteger(skip)) {
      context.addIssue({
        code: "custom",
        path: ["page"],
        message: "Pagination is outside the supported range",
      });
      return z.NEVER;
    }

    return { page, limit, skip, sort: query.sort };
  });

export const roomIdParamSchema = z
  .object({
    id: z.string().trim().min(1).max(ROOM_LIMITS.maxPathIdLength),
  })
  .strict();

export type CreateRoomInput = z.infer<typeof createRoomSchema>;
export type UpdateRoomInput = z.infer<typeof updateRoomSchema>;
export type RoomListQuery = z.infer<typeof roomListQuerySchema>;
export type PublicRoomListQuery = z.infer<typeof publicRoomListQuerySchema>;
