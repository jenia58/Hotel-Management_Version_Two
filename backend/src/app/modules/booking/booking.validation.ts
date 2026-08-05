import { z } from "zod";
import { envVars } from "../../config/env";
import {
  differenceInHotelNights,
  getHotelToday,
  parseHotelCalendarDate,
  toHotelDayBoundary,
} from "../../utils/hotel-date";
import { ROOM_LIMITS } from "../room/room.constant";
import { BOOKING_POLICY } from "./booking.constant";
import type { CreateBookingInput } from "./booking.interface";

export const createBookingSchema = z
  .object({
    roomId: z
      .string()
      .trim()
      .min(1, "roomId is required")
      .max(ROOM_LIMITS.maxPathIdLength),
    checkIn: z.string().min(1, "checkIn is required"),
    checkOut: z.string().min(1, "checkOut is required"),
    numberOfGuests: z
      .number({
        error: (issue) => {
          if (issue.input === undefined) return "numberOfGuests is required";
          if (issue.code === "invalid_type") return "numberOfGuests must be a number";
          return "Invalid numberOfGuests";
        },
      })
      .int("numberOfGuests must be an integer")
      .min(1, "numberOfGuests must be at least 1")
      .max(
        ROOM_LIMITS.maxCapacity,
        `numberOfGuests cannot exceed ${ROOM_LIMITS.maxCapacity}`,
      ),
  })
  .strict() // reject financials, userId, status, approval, payment, timestamp fields
  .transform((body, context): CreateBookingInput => {
    const timeZone = envVars.HOTEL_TIME_ZONE;
    const checkInDate = parseHotelCalendarDate(body.checkIn);
    const checkOutDate = parseHotelCalendarDate(body.checkOut);

    if (!checkInDate) {
      context.addIssue({
        code: "custom",
        path: ["checkIn"],
        message: "checkIn must be a real date in YYYY-MM-DD format",
      });
    }
    if (!checkOutDate) {
      context.addIssue({
        code: "custom",
        path: ["checkOut"],
        message: "checkOut must be a real date in YYYY-MM-DD format",
      });
    }
    if (!checkInDate || !checkOutDate) return z.NEVER;

    const today = getHotelToday(timeZone);
    if (checkInDate.dayIndex < today.dayIndex) {
      context.addIssue({
        code: "custom",
        path: ["checkIn"],
        message: "checkIn cannot be earlier than today",
      });
    }

    const numberOfNights = differenceInHotelNights(checkInDate, checkOutDate);
    if (numberOfNights <= 0) {
      context.addIssue({
        code: "custom",
        path: ["checkOut"],
        message: "checkOut must be later than checkIn",
      });
    } else if (numberOfNights > BOOKING_POLICY.maximumNights) {
      context.addIssue({
        code: "custom",
        path: ["checkOut"],
        message: `Stay cannot exceed ${BOOKING_POLICY.maximumNights} nights`,
      });
    }

    if (context.issues.length > 0) return z.NEVER;

    return {
      roomId: body.roomId,
      checkIn: checkInDate.value,
      checkOut: checkOutDate.value,
      checkInInstant: toHotelDayBoundary(checkInDate, timeZone),
      checkOutInstant: toHotelDayBoundary(checkOutDate, timeZone),
      numberOfGuests: body.numberOfGuests,
      numberOfNights,
    };
  });
