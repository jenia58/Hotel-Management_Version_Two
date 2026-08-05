export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div className="border-b border-base-300 pb-6">
        <h1 className="font-display text-4xl font-bold">Terms of Service</h1>
        <p className="text-sm text-base-content/60 mt-2">Last updated: August 2026</p>
      </div>

      <div className="alert alert-warning text-xs">
        Notice: This is a preliminary informational page for demonstration purposes and does not constitute a finalized legal document.
      </div>

      <div className="space-y-6 text-sm text-base-content/80 leading-relaxed">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-base-content">1. Reservation & Deposit Policy</h2>
          <p>
            Room reservations require a non-refundable deposit paid via secure payment gateway upon booking creation. Booking requests remain pending until confirmed by hotel admin concierge.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-base-content">2. Check-In & Identity Verification</h2>
          <p>
            Guests must complete phone verification and encrypted NID identity setup before submitting reservation requests. Valid physical identification matching the NID record is required upon arrival.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-base-content">3. Cancellation & Refunds</h2>
          <p>
            Rejections or cancellations initiated by hotel administration will trigger automated Stripe deposit refunds according to active hotel policies.
          </p>
        </section>
      </div>
    </div>
  );
}
