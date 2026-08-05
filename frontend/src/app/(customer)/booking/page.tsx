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
import { Bed, Users, CheckCircle } from "@phosphor-icons/react";

const stripeKey = publicEnv.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = stripeKey ? loadStripe(stripeKey) : null;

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
    <div className="max-w-4xl mx-auto space-y-8 py-8 px-4">
      {/* Step Header */}
      <div className="border-b border-neutral/10 pb-6 text-center space-y-2">
        <span className="text-primary font-semibold text-xs tracking-widest uppercase">Reservation Checkout</span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-neutral">Room Reservation & Deposit</h1>
        <p className="text-xs text-warm-gray max-w-lg mx-auto">
          Complete your travel dates and deposit payment to submit your suite reservation for hotel confirmation.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg text-center font-medium">
          {error}
        </div>
      )}

      {!existingBookingId ? (
        <div className="bg-white p-8 rounded-2xl border border-neutral/10 shadow-xl space-y-6">
          <h2 className="font-serif text-2xl font-bold text-neutral">Step 1: Reservation Details</h2>

          {room && (
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-neutral text-white p-6 rounded-xl border border-white/10 shadow-md">
              <div className="space-y-1">
                <span className="text-primary text-[10px] uppercase tracking-widest font-semibold">{room.type}</span>
                <h3 className="font-serif text-xl font-bold">{room.name}</h3>
                <div className="flex items-center gap-4 text-xs text-white/70 pt-1">
                  <span className="flex items-center gap-1"><Users size={14} className="text-primary" /> {room.capacity} Guests</span>
                  <span className="flex items-center gap-1"><Bed size={14} className="text-primary" /> {room.beds} Bed{room.beds > 1 ? "s" : ""}</span>
                </div>
              </div>
              <div className="text-right sm:text-right shrink-0">
                <span className="font-serif text-2xl font-bold text-primary">${room.pricePerNight}</span>
                <span className="text-xs text-white/60 block uppercase tracking-wider">/ night</span>
              </div>
            </div>
          )}

          <form onSubmit={handleCreateBooking} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-neutral/80">Check-In Date</label>
                <input
                  type="date"
                  required
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="input-elegant w-full py-2 text-sm text-neutral"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-neutral/80">Check-Out Date</label>
                <input
                  type="date"
                  required
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="input-elegant w-full py-2 text-sm text-neutral"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-neutral/80">Number of Guests</label>
              <select
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="input-elegant w-full py-2 text-sm text-neutral bg-transparent cursor-pointer"
              >
                <option value={1}>1 Guest</option>
                <option value={2}>2 Guests</option>
                <option value={3}>3 Guests</option>
                <option value={4}>4 Guests</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading || !roomId}
              className="btn-shimmer w-full bg-primary text-neutral font-semibold py-4 rounded-sm text-xs tracking-widest uppercase shadow-md hover:bg-primary/90 transition-colors"
            >
              {loading ? "PROCESSING RESERVATION..." : "CREATE RESERVATION & PROCEED TO DEPOSIT"}
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-white p-8 rounded-2xl border border-neutral/10 shadow-xl space-y-6">
          <div className="border-b border-neutral/10 pb-4 flex justify-between items-center">
            <div>
              <span className="text-primary font-semibold text-[10px] tracking-widest uppercase">Step 2 of 2</span>
              <h2 className="font-serif text-2xl font-bold text-neutral">Deposit Payment</h2>
              <p className="text-xs text-warm-gray">
                {storedSummary ? `Suite: ${storedSummary.roomName} (${storedSummary.checkIn} to ${storedSummary.checkOut})` : `Booking ID: ${existingBookingId}`}
              </p>
            </div>
            <span className="bg-neutral text-primary px-4 py-2 rounded-full font-serif font-bold text-sm border border-primary/30">
              {storedSummary ? `$${storedSummary.depositAmount} ${storedSummary.currency}` : "Deposit"}
            </span>
          </div>

          {flowState === "RECOVERING" && (
            <div className="text-center py-12 space-y-3">
              <div className="inline-block animate-spin text-primary text-2xl">⏳</div>
              <p className="text-xs text-warm-gray">Checking payment status & restoring session...</p>
            </div>
          )}

          {flowState === "DEPOSIT_PAID" && (
            <div className="p-6 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl space-y-2">
              <div className="flex items-center gap-2 font-serif font-bold text-lg text-emerald-950">
                <CheckCircle size={22} className="text-emerald-600" />
                <span>Deposit Received Successfully!</span>
              </div>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Your suite reservation request has been received and is awaiting hotel confirmation. You will receive an email once your booking is approved by our concierge team.
              </p>
            </div>
          )}

          {flowState === "AWAITING_WEBHOOK" && (
            <div className="p-6 bg-blue-50 border border-blue-200 text-blue-900 rounded-xl space-y-2">
              <p className="font-serif font-bold text-lg text-blue-950">Payment Processing...</p>
              <p className="text-xs text-blue-800 leading-relaxed">
                Your deposit payment is being confirmed by the payment gateway. Polling status...
              </p>
            </div>
          )}

          {flowState === "REFUNDED" && (
            <div className="p-6 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs">
              This booking deposit has been refunded. No further payment is required.
            </div>
          )}

          {flowState === "PAYMENT_REQUIRED" && clientSecret && stripePromise && (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <StripePaymentForm onPaymentSuccess={() => pollPaymentStatus(existingBookingId)} />
            </Elements>
          )}

          {flowState === "PAYMENT_REQUIRED" && !stripePromise && (
            <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-lg">
              Stripe publishable key is not configured in environment variables.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function BookingPage() {
  return (
    <AccountReadinessGuard>
      <Suspense fallback={<div className="py-20 text-center text-warm-gray text-xs">Loading reservation checkout...</div>}>
        <BookingContent />
      </Suspense>
    </AccountReadinessGuard>
  );
}
