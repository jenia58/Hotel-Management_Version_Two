export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div className="border-b border-base-300 pb-6">
        <h1 className="font-display text-4xl font-bold">Privacy Policy</h1>
        <p className="text-sm text-base-content/60 mt-2">Last updated: August 2026</p>
      </div>

      <div className="alert alert-warning text-xs">
        Notice: This is a preliminary informational page for demonstration purposes and does not constitute a finalized legal document.
      </div>

      <div className="space-y-6 text-sm text-base-content/80 leading-relaxed">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-base-content">1. Information Collection</h2>
          <p>
            Lumière Grand collects guest details required for hotel reservations, including full name, email address, phone number, and encrypted National ID (NID) credentials for check-in verification.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-base-content">2. Payment Security</h2>
          <p>
            Deposit and reservation payments are processed securely through Stripe PCI-compliant infrastructure. Raw credit card data is never stored on hotel servers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-base-content">3. Contact & Inquiries</h2>
          <p>
            For privacy inquiries or data requests, please contact our concierge team at <code>concierge@lumieregrand.com</code>.
          </p>
        </section>
      </div>
    </div>
  );
}
