import { Router } from "express";
import {
  requireActiveUser,
  requireAuth,
  requireRole,
} from "../../middlewares/auth.middleware";
import { validateRequest } from "../../middlewares/validateRequest";
import { RefundController } from "./refund.controller";
import { RefundValidation } from "./refund.validation";

const refundRouter = Router();

// GET /api/v1/refunds/:bookingId
refundRouter.get(
  "/:bookingId",
  requireAuth,
  requireActiveUser,
  requireRole("USER"),
  validateRequest(RefundValidation.refundBookingIdSchema),
  RefundController.getRefundByBookingId,
);

export default refundRouter;
