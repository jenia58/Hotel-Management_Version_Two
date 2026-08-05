import { Router } from "express";
import {
  requireActiveUser,
  requireAuth,
  requireIdentityConfigured,
  requirePhoneVerified,
  requireRole,
} from "../../middlewares/auth.middleware";
import { validateRequest } from "../../middlewares/validateRequest";
import { PaymentController } from "./payment.controller";
import { PaymentValidation } from "./payment.validation";

const paymentRouter = Router();

paymentRouter.post(
  "/create-payment-intent",
  requireAuth,
  requireActiveUser,
  requireRole("USER"),
  requirePhoneVerified,
  requireIdentityConfigured,
  validateRequest(PaymentValidation.createPaymentIntentSchema),
  PaymentController.createPaymentIntent,
);

paymentRouter.get(
  "/:bookingId",
  requireAuth,
  requireActiveUser,
  requireRole("USER"),
  validateRequest(PaymentValidation.paymentBookingIdSchema),
  PaymentController.getPaymentByBookingId,
);

export default paymentRouter;
