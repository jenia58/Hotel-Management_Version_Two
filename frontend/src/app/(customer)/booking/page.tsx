"use client";

import { fetchBrowserApi } from "@/lib/api/api-browser";
import { fetchPublicApi } from "@/lib/api/api-public";
import { publicEnv } from "@/lib/env";
import { AccountReadinessGuard } from "@/components/auth/AccountReadinessGuard";
import { StripePaymentForm } from "@/components/booking/StripePaymentForm";
import { BookingResponseData, BookingPaymentFlowState, StoredBookingSummary } from "@/types/booking";
import { CreatePaymentIntentResponse, PaymentStatusResponse } from "@/types/payment";
import { PublicRoom } from "@/types/room";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, useCallback, Suspense } from "react";

const stripePromise = loadStripe(publicEnv.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

function BookingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const roomId = searchParams.get("roomId");
  const existingBookingId = searchParams.get("bookingId");

  const [room, setRoom] = useState<PublicRoom | null>(null);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);

  const [storedSummary, setStoredSummary] = useState<StoredBookingSummary | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [flowState, setFlowState] = useState<BookingPaymentFlowState>("PAYMENT_REQUIRED");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch Room Info if roomId present
  useEffect(() => {
    if (roomId) {
      fetchPublicApi<{ success: true; message: string; data: PublicRoom }>(`/rooms/${roomId}`)
        .then((res) => setRoom(res.data))
        .catch(() => {});
    }
  }, [roomId]);

  // Payment Status Polling & Recovery
  const initOrRecoverPaymentIntent = useCallback(async (bId: string) => {
    try {
      const intentRes = await fetchBrowserApi<{ success: true; message: string; data: CreatePaymentIntentResponse }>("/payments/create-payment-intent", {
        method: "POST",
        body: JSON.stringify({ bookingId: bId }),
      });

      const data = intentRes.data;
      if (data.state === "REQUIRES_PAYMENT" && data.clientSecret) {
        setClientSecret(data.clientSecret);
        setFlowState("PAYMENT_REQUIRED");
      } else if (data.state === "PROCESSING" || data.state === "SUCCEEDED_AWAITING_WEBHOOK") {
        setFlowState("AWAITING_WEBHOOK");
      }
    } catch (err: unknown) {
      const msg = (err as Error).message || "";
      if (msg.includes("DEPOSIT_ALREADY_PAID")) {
        setFlowState("DEPOSIT_PAID");
      } else if (msg.includes("BOOKING_NOT_PAYABLE")) {
        setFlowState("PAYMENT_FAILED");
      } else if (msg.includes("PAYMENT_RECONCILIATION_REQUIRED")) {
        setFlowState("RECONCILIATION_REQUIRED");
      } else {
        setError(msg || "Failed to initialize payment gateway.");
      }
    }
  }, []);

  const pollPaymentStatus = useCallback(async (bId: string) => {
    try {
      const res = await fetchBrowserApi<{ success: true; message: string; data: PaymentStatusResponse }>(`/payments/${bId}`);
      const payment = res.data.payment;

      if (!payment || payment.status === "PENDING" || payment.status === "FAILED") {
        await initOrRecoverPaymentIntent(bId);
      } else if (payment.status === "PAID") {
        setFlowState("DEPOSIT_PAID");
      } else if (payment.status === "REFUNDED" || payment.status === "PARTIALLY_REFUNDED") {
        setFlowState("REFUNDED");
      }
    } catch {
      await initOrRecoverPaymentIntent(bId);
    }
  }, [initOrRecoverPaymentIntent]);

  // Restore Session Summary & Initiate Recovery on existingBookingId
  useEffect(() => {
    if (existingBookingId) {
      setFlowState("RECOVERING");
      const raw = sessionStorage.getItem(`booking:${existingBookingId}`);
      if (raw) {
        try {
          setStoredSummary(JSON.parse(raw));
        } catch {
          setStoredSummary(null);
        }
      }
      pollPaymentStatus(existingBookingId);
    }
  }, [existingBookingId, pollPaymentStatus]);

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomId || !room) return;
    setError(null);
    setLoading(true);

    try {
      // 1. Create Booking
      const bookingRes = await fetchBrowserApi<{ success: true; message: string; data: BookingResponseData }>("/bookings", {
        method: "POST",
        body: JSON.stringify({
          roomId,
          checkIn,
          checkOut,
          numberOfGuests: Number(guests),
        }),
      });

      const newBooking = bookingRes.data;

      // 2. Save display summary in sessionStorage
      const summary: StoredBookingSummary = {
        roomId,
        roomName: room.name,
        checkIn,
        checkOut,
        numberOfGuests: Number(guests),
        totalAmount: newBooking.totalAmount,
        depositAmount: newBooking.depositAmount,
        currency: newBooking.currency,
      };
      sessionStorage.setItem(`booking:${newBooking.id}`, JSON.stringify(summary));
      setStoredSummary(summary);

      router.replace(`/booking?bookingId=${newBooking.id}`);

      // 3. Create Payment Intent
      await initOrRecoverPaymentIntent(newBooking.id);
    } catch (err: unknown) {
      setError((err as Error).message || "Failed to create booking. Please check dates and room availability.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      <div className="border-b border-base-300 pb-4">
        <h1 className="font-display text-3xl font-bold">Room Booking & Reservation</h1>
        <p className="text-sm text-base-content/70 mt-1">
          Complete your dates and deposit payment to submit your booking request for hotel confirmation.
        </p>
      </div>

      {error && <div className="alert alert-error text-xs">{error}</div>}

      {!existingBookingId ? (
        <div className="bg-base-100 p-8 rounded-2xl border border-base-300 shadow-md space-y-6">
          <h2 className="font-display text-xl font-bold">Step 1: Reservation Details</h2>

          {room && (
            <div className="flex items-center gap-4 bg-base-200 p-4 rounded-xl border border-base-300">
              <div className="flex-1">
                <h3 className="font-display text-lg font-bold">{room.name}</h3>
                <p className="text-xs text-base-content/70">Room #{room.roomNumber} ({room.type})</p>
              </div>
              <div className="text-right">
                <span className="font-display text-lg font-bold text-primary">${room.pricePerNight}</span>
                <span className="text-xs text-base-content/60 block">/ night</span>
              </div>
            </div>
          )}

          <form onSubmit={handleCreateBooking} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label text-xs font-semibold uppercase">Check-In Date</label>
                <input
                  type="date"
                  required
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="input input-bordered w-full"
                />
              </div>
              <div>
                <label className="label text-xs font-semibold uppercase">Check-Out Date</label>
                <input
                  type="date"
                  required
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="input input-bordered w-full"
                />
              </div>
            </div>

            <div>
              <label className="label text-xs font-semibold uppercase">Number of Guests</label>
              <select
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="select select-bordered w-full"
              >
                <option value={1}>1 Guest</option>
                <option value={2}>2 Guests</option>
                <option value={3}>3 Guests</option>
                <option value={4}>4 Guests</option>
              </select>
            </div>

            <button type="submit" disabled={loading || !roomId} className="btn btn-primary w-full font-semibold">
              {loading ? <span className="loading loading-spinner"></span> : "CREATE RESERVATION & PROCEED TO DEPOSIT"}
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-base-100 p-8 rounded-2xl border border-base-300 shadow-md space-y-6">
          <div className="border-b border-base-200 pb-4 flex justify-between items-center">
            <div>
              <h2 className="font-display text-xl font-bold">Step 2: Deposit Payment</h2>
              <p className="text-xs text-base-content/60">
                {storedSummary ? `Suite: ${storedSummary.roomName} (${storedSummary.checkIn} to ${storedSummary.checkOut})` : `Booking ID: ${existingBookingId}`}
              </p>
            </div>
            <span className="badge badge-primary font-medium">
              {storedSummary ? `$${storedSummary.depositAmount} ${storedSummary.currency}` : "Deposit"}
            </span>
          </div>

          {flowState === "RECOVERING" && (
            <div className="text-center py-8">
              <span className="loading loading-spinner loading-md text-primary"></span>
              <p className="text-xs text-base-content/60 mt-2">Checking payment status & restoring session...</p>
            </div>
          )}

          {flowState === "DEPOSIT_PAID" && (
            <div className="alert alert-success text-sm space-y-2">
              <p className="font-semibold">✓ Deposit Received Successfully!</p>
              <p className="text-xs">Your booking request has been submitted and is currently awaiting hotel admin approval. You will receive an email once confirmed.</p>
            </div>
          )}

          {flowState === "AWAITING_WEBHOOK" && (
            <div className="alert alert-info text-sm space-y-2">
              <p className="font-semibold">⏳ Payment Processing...</p>
              <p className="text-xs">Your deposit payment is being confirmed by the payment gateway. Polling status...</p>
            </div>
          )}

          {flowState === "REFUNDED" && (
            <div className="alert alert-warning text-sm">
              This booking deposit has been refunded. No further payment is required.
            </div>
          )}

          {flowState === "PAYMENT_REQUIRED" && clientSecret && (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <StripePaymentForm onPaymentSuccess={() => pollPaymentStatus(existingBookingId)} />
            </Elements>
          )}
        </div>
      )}
    </div>
  );
}

export default function BookingPage() {
  return (
    <AccountReadinessGuard>
      <Suspense fallback={<div className="py-20 text-center"><span className="loading loading-spinner loading-lg text-primary"></span></div>}>
        <BookingContent />
      </Suspense>
    </AccountReadinessGuard>
  );
}
