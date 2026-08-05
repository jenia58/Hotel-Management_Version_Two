import status from "http-status";
import { Prisma } from "../../generated/prisma/client";
import type { TErrorResponse } from "../interfaces/error.interface";

const ACTIVE_BOOKING_OVERLAP_CONSTRAINT = "booking_no_overlapping_active_dates";

const isActiveBookingOverlapError = (
  error: Prisma.PrismaClientKnownRequestError
): boolean => {
  const metaText = JSON.stringify(error.meta ?? {});
  return (
    metaText.includes(ACTIVE_BOOKING_OVERLAP_CONSTRAINT) ||
    error.message.includes(ACTIVE_BOOKING_OVERLAP_CONSTRAINT)
  );
};

const safePrismaResponse = (
  statusCode: number,
  code: string,
  message: string
): TErrorResponse => ({
  success: false,
  statusCode,
  message,
  errorSources: [{ path: code, message }],
});

export const handlePrismaClientKnownRequestError = (
  error: Prisma.PrismaClientKnownRequestError
): TErrorResponse => {
  if (isActiveBookingOverlapError(error)) {
    return {
      success: false,
      statusCode: status.CONFLICT,
      message: "This room is not available for the selected dates.",
      code: "ROOM_NOT_AVAILABLE",
      errorSources: [
        {
          path: "booking",
          message: "This room is not available for the selected dates.",
        },
      ],
    };
  }

  if (error.code === "P2002") {
    return safePrismaResponse(status.CONFLICT, error.code, "A record with this value already exists");
  }
  if (["P2001", "P2025", "P2015", "P2018"].includes(error.code)) {
    return safePrismaResponse(status.NOT_FOUND, error.code, "The requested record was not found");
  }
  if (error.code.startsWith("P1") || ["P2024", "P2037"].includes(error.code)) {
    return safePrismaResponse(
      status.SERVICE_UNAVAILABLE,
      error.code,
      "The database service is temporarily unavailable"
    );
  }
  if (error.code.startsWith("P2")) {
    return safePrismaResponse(status.BAD_REQUEST, error.code, "The database operation was rejected");
  }
  return safePrismaResponse(
    status.INTERNAL_SERVER_ERROR,
    error.code,
    "An unexpected database error occurred"
  );
};

export const handlePrismaClientUnknownError = (): TErrorResponse =>
  safePrismaResponse(
    status.INTERNAL_SERVER_ERROR,
    "PRISMA_UNKNOWN",
    "An unexpected database error occurred"
  );

export const handlePrismaClientValidationError = (): TErrorResponse =>
  safePrismaResponse(status.BAD_REQUEST, "PRISMA_VALIDATION", "Invalid database operation input");

export const handlePrismaClientInitializationError = (): TErrorResponse =>
  safePrismaResponse(
    status.SERVICE_UNAVAILABLE,
    "PRISMA_INITIALIZATION",
    "The database service is temporarily unavailable"
  );

export const handlePrismaClientRustPanicError = (): TErrorResponse =>
  safePrismaResponse(
    status.INTERNAL_SERVER_ERROR,
    "PRISMA_ENGINE",
    "An unexpected database error occurred"
  );
