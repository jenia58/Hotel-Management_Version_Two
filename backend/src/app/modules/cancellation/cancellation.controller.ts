import type { RequestHandler } from "express";
import status from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { CancellationService } from "./cancellation.service";

const cancelBooking: RequestHandler = catchAsync(async (req, res) => {
  const bookingId = Array.isArray(req.params.id)
    ? req.params.id[0]
    : req.params.id;

  const data = await CancellationService.cancelBooking(
    req.currentUser!.id,
    bookingId,
    { reason: req.body.reason as string },
  );

  res.status(status.OK).json({
    success: true,
    message: "Booking cancelled successfully",
    data,
  });
});

export const CancellationController = { cancelBooking };
