-- Interpret legacy timestamp-without-time-zone values as UTC while converting
-- operational instants to timezone-aware PostgreSQL columns.
ALTER TABLE "user"
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "updatedAt" TYPE TIMESTAMPTZ(3) USING "updatedAt" AT TIME ZONE 'UTC';

ALTER TABLE "session"
  ALTER COLUMN "expiresAt" TYPE TIMESTAMPTZ(3) USING "expiresAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "updatedAt" TYPE TIMESTAMPTZ(3) USING "updatedAt" AT TIME ZONE 'UTC';

ALTER TABLE "account"
  ALTER COLUMN "accessTokenExpiresAt" TYPE TIMESTAMPTZ(3) USING "accessTokenExpiresAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "refreshTokenExpiresAt" TYPE TIMESTAMPTZ(3) USING "refreshTokenExpiresAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "updatedAt" TYPE TIMESTAMPTZ(3) USING "updatedAt" AT TIME ZONE 'UTC';

ALTER TABLE "verification"
  ALTER COLUMN "expiresAt" TYPE TIMESTAMPTZ(3) USING "expiresAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "updatedAt" TYPE TIMESTAMPTZ(3) USING "updatedAt" AT TIME ZONE 'UTC';

ALTER TABLE "room"
  ALTER COLUMN "deletedAt" TYPE TIMESTAMPTZ(3) USING "deletedAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "updatedAt" TYPE TIMESTAMPTZ(3) USING "updatedAt" AT TIME ZONE 'UTC';

ALTER TABLE "booking"
  ALTER COLUMN "approvedAt" TYPE TIMESTAMPTZ(3) USING "approvedAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "checkedInAt" TYPE TIMESTAMPTZ(3) USING "checkedInAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "completedAt" TYPE TIMESTAMPTZ(3) USING "completedAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "cancelledAt" TYPE TIMESTAMPTZ(3) USING "cancelledAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "updatedAt" TYPE TIMESTAMPTZ(3) USING "updatedAt" AT TIME ZONE 'UTC';

ALTER TABLE "payment"
  ALTER COLUMN "paidAt" TYPE TIMESTAMPTZ(3) USING "paidAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "failedAt" TYPE TIMESTAMPTZ(3) USING "failedAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "updatedAt" TYPE TIMESTAMPTZ(3) USING "updatedAt" AT TIME ZONE 'UTC';

ALTER TABLE "cancellation"
  ALTER COLUMN "cancellationTime" TYPE TIMESTAMPTZ(3) USING "cancellationTime" AT TIME ZONE 'UTC',
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "updatedAt" TYPE TIMESTAMPTZ(3) USING "updatedAt" AT TIME ZONE 'UTC';

ALTER TABLE "refund"
  ALTER COLUMN "processedAt" TYPE TIMESTAMPTZ(3) USING "processedAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "updatedAt" TYPE TIMESTAMPTZ(3) USING "updatedAt" AT TIME ZONE 'UTC';

ALTER TABLE "phone_otp_challenge"
  ALTER COLUMN "expiresAt" TYPE TIMESTAMPTZ(3) USING "expiresAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "usedAt" TYPE TIMESTAMPTZ(3) USING "usedAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "resendAvailableAt" TYPE TIMESTAMPTZ(3) USING "resendAvailableAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "updatedAt" TYPE TIMESTAMPTZ(3) USING "updatedAt" AT TIME ZONE 'UTC';

ALTER TABLE "email_log"
  ALTER COLUMN "sentAt" TYPE TIMESTAMPTZ(3) USING "sentAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "updatedAt" TYPE TIMESTAMPTZ(3) USING "updatedAt" AT TIME ZONE 'UTC';

ALTER TABLE "payment_gateway_event"
  ALTER COLUMN "processedAt" TYPE TIMESTAMPTZ(3) USING "processedAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC';

-- Scope external payment identifiers to their gateway.
DROP INDEX "payment_transactionId_key";
DROP INDEX "payment_gatewayPaymentId_key";
DROP INDEX "payment_gateway_gatewayPaymentId_idx";
DROP INDEX "payment_gateway_event_externalEventId_key";

CREATE UNIQUE INDEX "payment_gateway_transactionId_key"
  ON "payment"("gateway", "transactionId");
CREATE UNIQUE INDEX "payment_gateway_gatewayPaymentId_key"
  ON "payment"("gateway", "gatewayPaymentId");
CREATE UNIQUE INDEX "payment_gateway_event_gateway_externalEventId_key"
  ON "payment_gateway_event"("gateway", "externalEventId");

-- Permit one refund for each original payment within a cancellation.
DROP INDEX "refund_cancellationId_key";
CREATE UNIQUE INDEX "refund_cancellationId_paymentId_key"
  ON "refund"("cancellationId", "paymentId");

-- Room integrity.
ALTER TABLE "room"
  ADD CONSTRAINT "room_capacity_positive" CHECK ("capacity" > 0),
  ADD CONSTRAINT "room_beds_positive" CHECK ("beds" > 0),
  ADD CONSTRAINT "room_price_positive" CHECK ("pricePerNight" > 0),
  ADD CONSTRAINT "room_currency_format" CHECK ("currency" ~ '^[A-Z]{3}$');

-- Booking integrity.
ALTER TABLE "booking"
  ADD CONSTRAINT "booking_valid_date_range" CHECK ("checkOut" > "checkIn"),
  ADD CONSTRAINT "booking_guests_positive" CHECK ("numberOfGuests" > 0),
  ADD CONSTRAINT "booking_nights_positive" CHECK ("numberOfNights" > 0),
  ADD CONSTRAINT "booking_total_amount_nonnegative" CHECK ("totalAmount" >= 0),
  ADD CONSTRAINT "booking_deposit_amount_nonnegative" CHECK ("depositAmount" >= 0),
  ADD CONSTRAINT "booking_remaining_amount_nonnegative" CHECK ("remainingAmount" >= 0),
  ADD CONSTRAINT "booking_currency_format" CHECK ("currency" ~ '^[A-Z]{3}$');

-- Payment integrity.
ALTER TABLE "payment"
  ADD CONSTRAINT "payment_amount_nonnegative" CHECK ("amount" >= 0),
  ADD CONSTRAINT "payment_currency_format" CHECK ("currency" ~ '^[A-Z]{3}$');

-- Cancellation integrity.
ALTER TABLE "cancellation"
  ADD CONSTRAINT "cancellation_refund_percentage_range"
    CHECK ("refundPercentage" >= 0 AND "refundPercentage" <= 100),
  ADD CONSTRAINT "cancellation_service_fee_nonnegative" CHECK ("serviceFee" >= 0),
  ADD CONSTRAINT "cancellation_refund_amount_nonnegative" CHECK ("refundAmount" >= 0);

-- Refund integrity.
ALTER TABLE "refund"
  ADD CONSTRAINT "refund_amount_nonnegative" CHECK ("amount" >= 0),
  ADD CONSTRAINT "refund_currency_format" CHECK ("currency" ~ '^[A-Z]{3}$');

-- OTP integrity.
ALTER TABLE "phone_otp_challenge"
  ADD CONSTRAINT "phone_otp_attempt_count_nonnegative" CHECK ("attemptCount" >= 0),
  ADD CONSTRAINT "phone_otp_max_attempts_positive" CHECK ("maxAttempts" > 0),
  ADD CONSTRAINT "phone_otp_attempts_within_limit" CHECK ("attemptCount" <= "maxAttempts"),
  ADD CONSTRAINT "phone_otp_expiry_after_creation" CHECK ("expiresAt" > "createdAt"),
  ADD CONSTRAINT "phone_otp_resend_after_creation" CHECK ("resendAvailableAt" >= "createdAt");

-- Authentication-record integrity.
ALTER TABLE "session"
  ADD CONSTRAINT "session_expiry_after_creation" CHECK ("expiresAt" > "createdAt");

ALTER TABLE "verification"
  ADD CONSTRAINT "verification_expiry_after_creation" CHECK ("expiresAt" > "createdAt");
