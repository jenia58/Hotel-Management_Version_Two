import type { Server } from "node:http";
import { pathToFileURL } from "node:url";
import app from "./app";
import { envVars } from "./app/config/env";
import { prisma } from "./app/config/prisma";
import { closeMailer } from "./app/config/mailer";
import {
  startEmailDispatcher,
  stopEmailDispatcher,
} from "./app/modules/notification/notification.dispatcher";
import { logger } from "./app/utils/logger";

const SHUTDOWN_TIMEOUT_MS = 45_000;
let activeServer: Server | undefined;
let startupPromise: Promise<Server> | undefined;
let shutdownPromise: Promise<void> | undefined;
let signalHandlersRegistered = false;

const handleSignal = (signal: NodeJS.Signals): void => {
  void shutdownServer(signal).catch((error: unknown) => {
    logger.error("Graceful shutdown failed", { error });
    process.exitCode = 1;
  });
};

const registerSignalHandlers = (): void => {
  if (signalHandlersRegistered) return;
  process.once("SIGINT", handleSignal);
  process.once("SIGTERM", handleSignal);
  signalHandlersRegistered = true;
};

const unregisterSignalHandlers = (): void => {
  if (!signalHandlersRegistered) return;
  process.removeListener("SIGINT", handleSignal);
  process.removeListener("SIGTERM", handleSignal);
  signalHandlersRegistered = false;
};

export const startServer = async (): Promise<Server> => {
  if (activeServer) return activeServer;
  if (startupPromise) return startupPromise;

  startupPromise = new Promise<Server>((resolve, reject) => {
    const server = app.listen(envVars.PORT);
    server.once("listening", () => {
      activeServer = server;
      shutdownPromise = undefined;
      registerSignalHandlers();
      startEmailDispatcher();
      logger.info("Server started", { port: envVars.PORT, environment: envVars.NODE_ENV });
      resolve(server);
    });
    server.once("error", reject);
  }).finally(() => {
    startupPromise = undefined;
  });

  return startupPromise;
};

export const shutdownServer = async (reason = "manual"): Promise<void> => {
  if (shutdownPromise) return shutdownPromise;

  shutdownPromise = (async () => {
    unregisterSignalHandlers();
    const server = activeServer;
    activeServer = undefined;

    const forcedShutdown = setTimeout(() => {
      logger.error("Forcing server shutdown after timeout", { reason });
      server?.closeAllConnections();
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);
    forcedShutdown.unref();

    try {
      if (server) {
        await new Promise<void>((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        });
      }
      await stopEmailDispatcher({ timeoutMs: 35_000 });
      closeMailer();
      await prisma.$disconnect();
      logger.info("Server stopped", { reason });
    } finally {
      clearTimeout(forcedShutdown);
    }
  })();

  return shutdownPromise;
};

const isMainModule =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  startServer().catch((error: unknown) => {
    logger.error("Failed to start server", { error });
    process.exitCode = 1;
  });
}
