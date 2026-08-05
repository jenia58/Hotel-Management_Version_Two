import { TZDateMini } from "@date-fns/tz";

const MILLISECONDS_PER_CALENDAR_DAY = 86_400_000;
const HOTEL_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export const HOTEL_DATE_LIMITS = {
  minimumYear: 1_000,
  maximumYear: 9_999,
} as const;

export interface HotelCalendarDate {
  value: string;
  year: number;
  month: number;
  day: number;
  dayIndex: number;
}

export const parseHotelCalendarDate = (
  value: string,
): HotelCalendarDate | null => {
  const match = HOTEL_DATE_PATTERN.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (
    year < HOTEL_DATE_LIMITS.minimumYear ||
    year > HOTEL_DATE_LIMITS.maximumYear
  ) {
    return null;
  }

  const dayTimestamp = Date.UTC(year, month - 1, day);
  const validationDate = new Date(dayTimestamp);

  if (
    validationDate.getUTCFullYear() !== year ||
    validationDate.getUTCMonth() !== month - 1 ||
    validationDate.getUTCDate() !== day
  ) {
    return null;
  }

  return {
    value,
    year,
    month,
    day,
    dayIndex: Math.floor(dayTimestamp / MILLISECONDS_PER_CALENDAR_DAY),
  };
};

export const toHotelDayBoundary = (
  date: HotelCalendarDate,
  timeZone: string,
): Date => {
  const zonedDate = new TZDateMini(
    date.year,
    date.month - 1,
    date.day,
    timeZone,
  );
  const timestamp = zonedDate.getTime();

  if (!Number.isFinite(timestamp)) {
    throw new Error("Hotel date boundary could not be resolved");
  }

  return new Date(timestamp);
};

export const differenceInHotelNights = (
  checkIn: HotelCalendarDate,
  checkOut: HotelCalendarDate,
): number => checkOut.dayIndex - checkIn.dayIndex;

export const formatHotelLocalDate = (
  utcBoundary: Date,
  timeZone: string,
): string => {
  const zoned = new TZDateMini(utcBoundary.getTime(), timeZone);
  return [
    zoned.getFullYear().toString().padStart(4, "0"),
    String(zoned.getMonth() + 1).padStart(2, "0"),
    String(zoned.getDate()).padStart(2, "0"),
  ].join("-");
};

export const formatHotelLocalDateTime = (
  date: Date,
  timeZone: string,
): string =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);

export const getHotelToday = (
  timeZone: string,
  now: Date = new Date(),
): HotelCalendarDate => {
  const hotelNow = new TZDateMini(now.getTime(), timeZone);
  const value = [
    hotelNow.getFullYear().toString().padStart(4, "0"),
    String(hotelNow.getMonth() + 1).padStart(2, "0"),
    String(hotelNow.getDate()).padStart(2, "0"),
  ].join("-");
  const parsed = parseHotelCalendarDate(value);

  if (!parsed) throw new Error("Hotel calendar date could not be resolved");
  return parsed;
};
