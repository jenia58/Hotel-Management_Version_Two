import type { RequestHandler } from "express";
import status from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { RefundService } from "./refund.service";

const getRefundByBookingId: RequestHandler = catchAsync(async (req, res) => {
  const bookingId = Array.isArray(req.params.bookingId)
    ? req.params.bookingId[0]
    : req.params.bookingId;

  const data = await RefundService.getRefundByBookingId(
    req.currentUser!.id,
    bookingId,
  );

  res.status(status.OK).json({
    success: true,
    message: "Refund status retrieved successfully",
    data,
  });
});

export const RefundController = { getRefundByBookingId };
