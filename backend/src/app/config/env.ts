import "dotenv/config";
import { z } from "zod";

const normalizeUrl = (value: string): string => value.replace(/\/$/, "");

const coreEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  DATABASE_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url().transform(normalizeUrl),
  FRONTEND_URL: z.string().url().transform(normalizeUrl),
});

export type CoreEnv = z.infer<typeof coreEnvSchema>;
export const envVars: CoreEnv = coreEnvSchema.parse(process.env);
