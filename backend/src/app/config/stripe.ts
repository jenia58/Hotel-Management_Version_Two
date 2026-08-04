import Stripe from "stripe";
import { getStripeEnv } from "./integration-env";

const { STRIPE_SECRET_KEY } = getStripeEnv();

export const stripe = new Stripe(STRIPE_SECRET_KEY);
