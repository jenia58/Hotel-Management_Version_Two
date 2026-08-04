import type { RequestHandler } from "express";
import status from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { PaymentService } from "./payment.service";

const createPaymentIntent: RequestHandler = catchAsync(async (req, res) => {
  const data = await PaymentService.createPaymentIntent(
    req.currentUser!.id,
    req.body,
  );

  res.status(status.OK).json({
    success: true,
    message: "Payment intent initialized successfully",
    data,
  });
});

const getPaymentByBookingId: RequestHandler = catchAsync(async (req, res) => {
  const bookingId = Array.isArray(req.params.bookingId)
    ? req.params.bookingId[0]
    : req.params.bookingId;

  const data = await PaymentService.getPaymentByBookingId(
    req.currentUser!.id,
    bookingId,
  );

  res.status(status.OK).json({
    success: true,
    message: "Deposit payment status retrieved successfully",
    data,
  });
});

export const PaymentController = {
  createPaymentIntent,
  getPaymentByBookingId,
};
