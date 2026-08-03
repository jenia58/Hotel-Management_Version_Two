const REDACTED = "[REDACTED]";
const sensitiveKey =
  /password|secret|token|authorization|cookie|nid|identity|holder.?name|otp|verification.?code|database_?(url|error)/i;
const databaseUrl = /postgres(?:ql)?:\/\/[^\s]+/gi;

const sanitize = (value: unknown, key = ""): unknown => {
  if (sensitiveKey.test(key)) return REDACTED;
  if (typeof value === "string") return value.replace(databaseUrl, REDACTED);
  if (value instanceof Error) return { name: value.name, message: sanitize(value.message) };
  if (Array.isArray(value)) return value.map((entry) => sanitize(entry));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([entryKey, entryValue]) => [
        entryKey,
        sanitize(entryValue, entryKey),
      ])
    );
  }
  return value;
};

const write = (
  level: "info" | "warn" | "error",
  message: string,
  metadata?: Record<string, unknown>
): void => {
  const payload = JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(metadata ? { metadata: sanitize(metadata) } : {}),
  });
  const output = level === "error" ? console.error : level === "warn" ? console.warn : console.info;
  output(payload);
};

export const logger = {
  info: (message: string, metadata?: Record<string, unknown>) =>
    write("info", message, metadata),
  warn: (message: string, metadata?: Record<string, unknown>) =>
    write("warn", message, metadata),
  error: (message: string, metadata?: Record<string, unknown>) =>
    write("error", message, metadata),
};
