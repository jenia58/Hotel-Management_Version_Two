export const EMAIL_POLICY = {
  maximumAttempts: 3,
  dispatcherBatchSize: 20,
  dispatcherIntervalMs: 60_000,
  claimLeaseMs: 10 * 60_000,
  retryDelaysMs: [
    0,
    60_000,
    5 * 60_000,
  ],
  maximumFailureReasonLength: 500,
  deliveryConcurrency: 3,
} as const;
