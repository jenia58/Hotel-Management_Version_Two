import { Router, type RequestHandler } from "express";
import status from "http-status";
import { getStripeEnv } from "../../config/integration-env";
import { stripe } from "../../config/stripe";
import { catchAsync } from "../../utils/catchAsync";
import { stripeSignatureInvalidError } from "./payment.error";
import { PaymentService } from "./payment.service";

const handleStripeWebhook: RequestHandler = catchAsync(async (req, res) => {
  const signature = req.headers["stripe-signature"];

  if (!signature || typeof signature !== "string") {
    throw stripeSignatureInvalidError();
  }

  const { STRIPE_WEBHOOK_SECRET } = getStripeEnv();

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      STRIPE_WEBHOOK_SECRET,
    );
  } catch (_err) {
    throw stripeSignatureInvalidError();
  }

  await PaymentService.processStripeWebhookEvent(event);

  res.status(status.OK).json({ received: true });
});

const stripeWebhookRouter = Router();
stripeWebhookRouter.post("/", handleStripeWebhook);

export default stripeWebhookRouter;
