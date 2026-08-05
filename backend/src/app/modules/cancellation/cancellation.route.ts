import { Router } from "express";
import {
  requireActiveUser,
  requireAuth,
  requireRole,
} from "../../middlewares/auth.middleware";
import { validateRequest } from "../../middlewares/validateRequest";
import { CancellationController } from "./cancellation.controller";
import { CancellationValidation } from "./cancellation.validation";

const cancellationRouter = Router();

// POST /api/v1/bookings/:id/cancel
cancellationRouter.post(
  "/:id/cancel",
  requireAuth,
  requireActiveUser,
  requireRole("USER"),
  validateRequest(CancellationValidation.cancelBookingSchema),
  CancellationController.cancelBooking,
);

export default cancellationRouter;
