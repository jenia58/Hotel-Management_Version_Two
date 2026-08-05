import { toNodeHandler } from 'better-auth/node';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { envVars } from './app/config/env';
import { auth } from './app/lib/auth';
import { globalErrorHandler } from './app/middlewares/global-error.middleware';
import { notFoundHandler } from './app/middlewares/not-found.middleware';
import stripeWebhookRouter from './app/modules/payment/stripe-webhook.route';
import router from './app/router/index.route';

const app = express();

app.use(
  cors({
    origin: envVars.FRONTEND_URL,
    credentials: true,
  })
);

app.all('/api/auth/*splat', toNodeHandler(auth));

app.use(cookieParser());

// Stripe webhook must receive the raw body before JSON parsing
app.use('/api/v1/webhooks/stripe', express.raw({ type: 'application/json' }), stripeWebhookRouter);

app.use(express.json());
app.use('/api/v1', router);
app.use('/api/v1', notFoundHandler);
app.use(globalErrorHandler);

export { app };
export default app;
