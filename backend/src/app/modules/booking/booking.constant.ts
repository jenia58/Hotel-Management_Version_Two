export const BOOKING_POLICY = {
  depositAmount: "20.00",
  supportedCurrency: "USD",
  maximumTotalAmount: "9999999999.99", // matches @db.Decimal(12, 2)
  maximumNights: 365,
  maximumSerializableAttempts: 3,
} as const;
