import type { ErrorRequestHandler } from "express";
import status from "http-status";
import { ZodError } from "zod";
import { Prisma } from "../../generated/prisma/client";
import AppError from "../errors/AppError";
import {
  handlePrismaClientInitializationError,
  handlePrismaClientKnownRequestError,
  handlePrismaClientRustPanicError,
  handlePrismaClientUnknownError,
  handlePrismaClientValidationError,
} from "../errors/handlePrismaErrors";
import { handleZodError } from "../errors/handleZodError";
import type { TErrorResponse } from "../interfaces/error.interface";
import { logger } from "../utils/logger";

export const globalErrorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  logger.error("Application request failed", {
    method: req.method,
    path: req.originalUrl,
    error,
    prismaCode:
      error instanceof Prisma.PrismaClientKnownRequestError ? error.code : undefined,
    prismaMeta:
      error instanceof Prisma.PrismaClientKnownRequestError ? error.meta : undefined,
  });

  let response: TErrorResponse;

  if (error instanceof ZodError) {
    response = handleZodError(error);
  } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    response = handlePrismaClientKnownRequestError(error);
  } else if (error instanceof Prisma.PrismaClientUnknownRequestError) {
    response = handlePrismaClientUnknownError();
  } else if (error instanceof Prisma.PrismaClientValidationError) {
    response = handlePrismaClientValidationError();
  } else if (error instanceof Prisma.PrismaClientInitializationError) {
    response = handlePrismaClientInitializationError();
  } else if (error instanceof Prisma.PrismaClientRustPanicError) {
    response = handlePrismaClientRustPanicError();
  } else if (error instanceof AppError) {
    response = {
      success: false,
      statusCode: error.statusCode,
      message: error.message,
      code: error.code,
      errorSources: [{ path: req.originalUrl, message: error.message }],
    };
  } else {
    response = {
      success: false,
      statusCode: status.INTERNAL_SERVER_ERROR,
      message: "Internal server error",
      errorSources: [{ path: req.originalUrl, message: "Internal server error" }],
    };
  }

  res.status(response.statusCode ?? status.INTERNAL_SERVER_ERROR).json({
    success: false,
    message: response.message,
    ...(response.code ? { code: response.code } : {}),
    errorSources: response.errorSources,
    ...(process.env.NODE_ENV !== "production" && error instanceof AppError
      ? { stack: error.stack }
      : {}),
  });
};
