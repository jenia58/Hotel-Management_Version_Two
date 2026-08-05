import type { RequestHandler } from "express";
import status from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { BookingService } from "./booking.service";
import { createBookingSchema } from "./booking.validation";

const createBooking: RequestHandler = catchAsync(async (req, res) => {
  const input = createBookingSchema.parse(req.body);
  const data = await BookingService.createBooking(req.currentUser!.id, input);

  res.status(status.CREATED).json({
    success: true,
    message: "Booking request created successfully",
    data,
  });
});

export const BookingController = { createBooking };
