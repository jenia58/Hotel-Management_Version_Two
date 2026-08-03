import cors from "cors";
import express from "express";
import { toNodeHandler } from "better-auth/node";
import { envVars } from "./app/config/env";
import { auth } from "./app/lib/auth";
import { globalErrorHandler } from "./app/middlewares/global-error.middleware";
import { notFoundHandler } from "./app/middlewares/not-found.middleware";
import router from "./app/router/index.route";

const app = express();

app.use(
  cors({
    origin: envVars.FRONTEND_URL,
    credentials: true,
  })
);

app.all("/api/auth/*splat", toNodeHandler(auth));
app.use(express.json());
app.use("/api/v1", router);
app.use("/api/v1", notFoundHandler);
app.use(globalErrorHandler);

export { app };
export default app;
