"use client";

export default function ContactPage() {
  return (
    <div className="space-y-16 pb-20">
      <section className="bg-neutral text-neutral-content py-16 text-center">
        <div className="max-w-3xl mx-auto px-4 space-y-3">
          <span className="text-primary font-semibold text-xs tracking-widest uppercase">Get in Touch</span>
          <h1 className="font-display text-4xl font-bold">Contact Concierge</h1>
          <p className="text-neutral-content/80 text-sm max-w-lg mx-auto">
            Our white-glove concierge is available 24/7 to assist with room reservations and inquiries.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div className="bg-base-200 p-8 rounded-2xl border border-base-300 space-y-6">
            <h2 className="font-display text-2xl font-bold text-primary">Hotel Address & Inquiries</h2>
            <div className="space-y-4 text-sm text-base-content/80">
              <p>📍 <strong>Address:</strong> 124 Heritage Boulevard, Grand City, GC 10001</p>
              <p>📞 <strong>Phone:</strong> +1 (800) 555-0199 / +1 (800) 555-0200</p>
              <p>✉️ <strong>Email:</strong> concierge@lumieregrand.com</p>
              <p>🕒 <strong>Front Desk:</strong> 24 Hours Daily</p>
            </div>
          </div>

          <div className="bg-base-200 p-8 rounded-2xl border border-base-300 space-y-4">
            <h3 className="font-display text-xl font-bold">Frequently Asked Questions</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="font-semibold text-base-content">What time is check-in and check-out?</p>
                <p className="text-base-content/70">Check-in is at 3:00 PM and check-out is at 11:00 AM.</p>
              </div>
              <div>
                <p className="font-semibold text-base-content">Is valet parking available?</p>
                <p className="text-base-content/70">Yes, 24-hour private valet parking is available for all guests.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-base-100 p-8 rounded-2xl border border-base-300 shadow-md space-y-6">
          <div className="border-b border-base-200 pb-4">
            <h2 className="font-display text-2xl font-bold">Send Inquiries</h2>
            <p className="text-xs text-base-content/60 mt-1">
              Note: Contact message submission is currently for demonstration purposes. Direct inquiries can be made via email or phone above.
            </p>
          </div>

          <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
            <div>
              <label className="label text-xs font-semibold uppercase">Full Name</label>
              <input type="text" className="input input-bordered w-full" placeholder="John Doe" disabled />
            </div>
            <div>
              <label className="label text-xs font-semibold uppercase">Email Address</label>
              <input type="email" className="input input-bordered w-full" placeholder="john@example.com" disabled />
            </div>
            <div>
              <label className="label text-xs font-semibold uppercase">Message</label>
              <textarea className="textarea textarea-bordered w-full h-32" placeholder="Your inquiry..." disabled></textarea>
            </div>
            <div className="alert alert-info text-xs">
              Direct submission API is not available in the current release. Please call our 24/7 concierge at +1 (800) 555-0199.
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
