-- Read-only checks that must return zero rows before hardening migration deploy.
-- Output intentionally contains only table names, rule names, and record IDs.
WITH violations AS (
  SELECT 'room'::text AS table_name, 'room_capacity_positive'::text AS rule_name, id::text AS record_ids
  FROM "room" WHERE capacity <= 0
  UNION ALL
  SELECT 'room', 'room_beds_positive', id FROM "room" WHERE beds <= 0
  UNION ALL
  SELECT 'room', 'room_price_positive', id FROM "room" WHERE "pricePerNight" <= 0
  UNION ALL
  SELECT 'room', 'room_currency_format', id FROM "room" WHERE currency !~ '^[A-Z]{3}$'
  UNION ALL
  SELECT 'booking', 'booking_valid_date_range', id FROM "booking" WHERE "checkOut" <= "checkIn"
  UNION ALL
  SELECT 'booking', 'booking_guests_positive', id FROM "booking" WHERE "numberOfGuests" <= 0
  UNION ALL
  SELECT 'booking', 'booking_nights_positive', id FROM "booking" WHERE "numberOfNights" <= 0
  UNION ALL
  SELECT 'booking', 'booking_total_amount_nonnegative', id FROM "booking" WHERE "totalAmount" < 0
  UNION ALL
  SELECT 'booking', 'booking_deposit_amount_nonnegative', id FROM "booking" WHERE "depositAmount" < 0
  UNION ALL
  SELECT 'booking', 'booking_remaining_amount_nonnegative', id FROM "booking" WHERE "remainingAmount" < 0
  UNION ALL
  SELECT 'booking', 'booking_currency_format', id FROM "booking" WHERE currency !~ '^[A-Z]{3}$'
  UNION ALL
  SELECT 'payment', 'payment_amount_nonnegative', id FROM "payment" WHERE amount < 0
  UNION ALL
  SELECT 'payment', 'payment_currency_format', id FROM "payment" WHERE currency !~ '^[A-Z]{3}$'
  UNION ALL
  SELECT 'cancellation', 'cancellation_refund_percentage_range', id
  FROM "cancellation" WHERE "refundPercentage" < 0 OR "refundPercentage" > 100
  UNION ALL
  SELECT 'cancellation', 'cancellation_service_fee_nonnegative', id
  FROM "cancellation" WHERE "serviceFee" < 0
  UNION ALL
  SELECT 'cancellation', 'cancellation_refund_amount_nonnegative', id
  FROM "cancellation" WHERE "refundAmount" < 0
  UNION ALL
  SELECT 'refund', 'refund_amount_nonnegative', id FROM "refund" WHERE amount < 0
  UNION ALL
  SELECT 'refund', 'refund_currency_format', id FROM "refund" WHERE currency !~ '^[A-Z]{3}$'
  UNION ALL
  SELECT 'phone_otp_challenge', 'phone_otp_attempt_count_nonnegative', id
  FROM "phone_otp_challenge" WHERE "attemptCount" < 0
  UNION ALL
  SELECT 'phone_otp_challenge', 'phone_otp_max_attempts_positive', id
  FROM "phone_otp_challenge" WHERE "maxAttempts" <= 0
  UNION ALL
  SELECT 'phone_otp_challenge', 'phone_otp_attempts_within_limit', id
  FROM "phone_otp_challenge" WHERE "attemptCount" > "maxAttempts"
  UNION ALL
  SELECT 'phone_otp_challenge', 'phone_otp_expiry_after_creation', id
  FROM "phone_otp_challenge" WHERE "expiresAt" <= "createdAt"
  UNION ALL
  SELECT 'phone_otp_challenge', 'phone_otp_resend_after_creation', id
  FROM "phone_otp_challenge" WHERE "resendAvailableAt" < "createdAt"
  UNION ALL
  SELECT 'session', 'session_expiry_after_creation', id FROM "session" WHERE "expiresAt" <= "createdAt"
  UNION ALL
  SELECT 'verification', 'verification_expiry_after_creation', id
  FROM "verification" WHERE "expiresAt" <= "createdAt"
  UNION ALL
  SELECT 'payment', 'payment_gateway_transactionId_unique', string_agg(id, ',' ORDER BY id)
  FROM "payment" WHERE "transactionId" IS NOT NULL
  GROUP BY gateway, "transactionId" HAVING count(*) > 1
  UNION ALL
  SELECT 'payment', 'payment_gateway_gatewayPaymentId_unique', string_agg(id, ',' ORDER BY id)
  FROM "payment" WHERE "gatewayPaymentId" IS NOT NULL
  GROUP BY gateway, "gatewayPaymentId" HAVING count(*) > 1
  UNION ALL
  SELECT 'payment_gateway_event', 'gateway_externalEventId_unique', string_agg(id, ',' ORDER BY id)
  FROM "payment_gateway_event"
  GROUP BY gateway, "externalEventId" HAVING count(*) > 1
  UNION ALL
  SELECT 'refund', 'refund_cancellation_payment_unique', string_agg(id, ',' ORDER BY id)
  FROM "refund"
  GROUP BY "cancellationId", "paymentId" HAVING count(*) > 1
  UNION ALL
  SELECT 'refund', 'refund_booking_relation_consistent', r.id
  FROM "refund" r
  JOIN "cancellation" c ON c.id = r."cancellationId"
  JOIN "payment" p ON p.id = r."paymentId"
  WHERE r."bookingId" <> c."bookingId" OR r."bookingId" <> p."bookingId"
)
SELECT table_name, rule_name, record_ids
FROM violations
ORDER BY table_name, rule_name, record_ids;
