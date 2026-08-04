import { Router } from "express";
import {
  requireActiveUser,
  requireAuth,
  requireRole,
} from "../../middlewares/auth.middleware";
import { AdminBookingController } from "./admin-booking.controller";

const adminBookingRouter = Router();

// GET /api/v1/admin/bookings
adminBookingRouter.get(
  "/",
  requireAuth,
  requireActiveUser,
  requireRole("ADMIN"),
  AdminBookingController.getBookings,
);

// GET /api/v1/admin/bookings/:id
adminBookingRouter.get(
  "/:id",
  requireAuth,
  requireActiveUser,
  requireRole("ADMIN"),
  AdminBookingController.getBookingDetail,
);

// POST /api/v1/admin/bookings/:id/approve
adminBookingRouter.post(
  "/:id/approve",
  requireAuth,
  requireActiveUser,
  requireRole("ADMIN"),
  AdminBookingController.approveBooking,
);

// POST /api/v1/admin/bookings/:id/reject
adminBookingRouter.post(
  "/:id/reject",
  requireAuth,
  requireActiveUser,
  requireRole("ADMIN"),
  AdminBookingController.rejectBooking,
);

export default adminBookingRouter;
