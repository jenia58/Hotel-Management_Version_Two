import { Router } from "express";
import {
  requireActiveUser,
  requireAuth,
  requireIdentityConfigured,
  requirePhoneVerified,
  requireRole,
} from "../../middlewares/auth.middleware";
import { BookingController } from "./booking.controller";

const bookingRouter = Router();

bookingRouter.post(
  "/",
  requireAuth,
  requireActiveUser,
  requireRole("USER"),
  requirePhoneVerified,
  requireIdentityConfigured,
  BookingController.createBooking,
);

export default bookingRouter;
