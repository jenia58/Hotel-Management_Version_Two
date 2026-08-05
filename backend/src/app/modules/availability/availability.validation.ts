import { z } from "zod";
import { envVars } from "../../config/env";
import {
  differenceInHotelNights,
  getHotelToday,
  parseHotelCalendarDate,
  toHotelDayBoundary,
} from "../../utils/hotel-date";
import { ROOM_LIMITS } from "../room/room.constant";
import { positiveIntegerString } from "../room/room.validation";
import type { NormalizedAvailabilityQuery } from "./availability.interface";

export const availabilityQuerySchema = z
  .object({
    checkIn: z.string(),
    checkOut: z.string(),
    numberOfGuests: positiveIntegerString(
      ROOM_LIMITS.maxCapacity,
      "Number of guests",
    ),
  })
  .strict()
  .transform((query, context): NormalizedAvailabilityQuery => {
    const timeZone = envVars.HOTEL_TIME_ZONE;
    const checkInDate = parseHotelCalendarDate(query.checkIn);
    const checkOutDate = parseHotelCalendarDate(query.checkOut);

    if (!checkInDate) {
      context.addIssue({
        code: "custom",
        path: ["checkIn"],
        message: "Check-in must be a real date in YYYY-MM-DD format",
      });
    }

    if (!checkOutDate) {
      context.addIssue({
        code: "custom",
        path: ["checkOut"],
        message: "Check-out must be a real date in YYYY-MM-DD format",
      });
    }

    if (!checkInDate || !checkOutDate) return z.NEVER;

    const today = getHotelToday(timeZone);
    if (checkInDate.dayIndex < today.dayIndex) {
      context.addIssue({
        code: "custom",
        path: ["checkIn"],
        message: "Check-in cannot be earlier than today",
      });
    }

    const numberOfNights = differenceInHotelNights(checkInDate, checkOutDate);
    if (numberOfNights <= 0) {
      context.addIssue({
        code: "custom",
        path: ["checkOut"],
        message: "Check-out must be later than check-in",
      });
    }

    if (context.issues.length > 0) return z.NEVER;

    return {
      checkIn: checkInDate.value,
      checkOut: checkOutDate.value,
      checkInInstant: toHotelDayBoundary(checkInDate, timeZone),
      checkOutInstant: toHotelDayBoundary(checkOutDate, timeZone),
      numberOfGuests: Number(query.numberOfGuests),
      numberOfNights,
    };
  });
