import type { RequestHandler } from "express";
import status from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { AdminBookingService } from "./admin-booking.service";
import { AdminBookingValidation } from "./admin-booking.validation";

const getBookings: RequestHandler = catchAsync(async (req, res) => {
  const parsed = AdminBookingValidation.adminBookingListSchema.parse({
    query: req.query,
  });

  const data = await AdminBookingService.getBookings(parsed.query);

  res.status(status.OK).json({
    success: true,
    message: "Admin bookings retrieved successfully",
    ...data,
  });
});

const getBookingDetail: RequestHandler = catchAsync(async (req, res) => {
  const parsed = AdminBookingValidation.adminBookingDetailSchema.parse({
    params: req.params,
  });

  const data = await AdminBookingService.getBookingDetail(parsed.params.id);

  res.status(status.OK).json({
    success: true,
    message: "Admin booking details retrieved successfully",
    data,
  });
});

const approveBooking: RequestHandler = catchAsync(async (req, res) => {
  const parsed = AdminBookingValidation.approveBookingSchema.parse({
    params: req.params,
    body: req.body,
  });

  const data = await AdminBookingService.approveBooking(
    req.currentUser!.id,
    parsed.params.id,
  );

  res.status(status.OK).json({
    success: true,
    message: "Booking approved successfully",
    data,
  });
});

const rejectBooking: RequestHandler = catchAsync(async (req, res) => {
  const parsed = AdminBookingValidation.rejectBookingSchema.parse({
    params: req.params,
    body: req.body,
  });

  const data = await AdminBookingService.rejectBooking(
    req.currentUser!.id,
    parsed.params.id,
    { reason: parsed.body.reason },
  );

  res.status(status.OK).json({
    success: true,
    message: "Booking rejected successfully",
    data,
  });
});

export const AdminBookingController = {
  getBookings,
  getBookingDetail,
  approveBooking,
  rejectBooking,
};
