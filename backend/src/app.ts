import { toNodeHandler } from 'better-auth/node';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Application, Request, Response } from 'express';
import { envVars } from './app/config/env';
import { auth } from './app/lib/auth';
import { globalErrorHandler } from './app/middlewares/global-error.middleware';
import { notFoundHandler } from './app/middlewares/not-found.middleware';
import stripeWebhookRouter from './app/modules/payment/stripe-webhook.route';
import router from './app/router/index.route';

const app: Application = express();

// Stripe webhook must receive the raw body before JSON parsing
app.use('/api/v1/webhooks/stripe', express.raw({ type: 'application/json' }), stripeWebhookRouter);

// parsers
app.use(express.json());

// cors
app.use(
  cors({
    origin: envVars.FRONTEND_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-workspace-id', 'Cookie'],
    exposedHeaders: ['Content-Type', 'Set-Cookie'],
  })
);

app.all('/api/auth/*splat', toNodeHandler(auth));

app.use(cookieParser());

//* application routes
app.use('/api/v1', router);

//* Basic route
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Hotel Management API server is running',
    endpoints: {
      auth: '/api/auth',
      apiV1: '/api/v1',
    },
  });
});

//! not found handler
app.use('/api/v1', notFoundHandler);

//! global error handler
app.use(globalErrorHandler);

export { app };
export default app;
