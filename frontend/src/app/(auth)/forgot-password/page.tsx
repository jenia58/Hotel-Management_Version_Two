"use client";

import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react";

export default function ForgotPasswordPage() {
  return (
    <div className="animate-fade-up bg-white/90 backdrop-blur-xl p-8 sm:p-10 rounded-2xl shadow-2xl border border-neutral/10 space-y-6 max-w-md w-full mx-auto text-center">
      {/* Header */}
      <div className="space-y-2">
        <span className="text-primary font-semibold text-xs tracking-widest uppercase">Account Recovery</span>
        <h1 className="font-serif text-3xl font-bold text-neutral">Password Reset</h1>
        <p className="text-xs text-warm-gray">Reset credentials for your guest account</p>
      </div>

      {/* Honest Notice Box */}
      <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-lg text-left leading-relaxed">
        <p className="font-semibold text-amber-950 mb-1">Feature Deferred</p>
        Password recovery is not available in the current release. For credential recovery assistance, please contact the front desk concierge directly.
      </div>

      {/* Disabled Form Shell */}
      <form onSubmit={(e) => e.preventDefault()} className="space-y-5 text-left opacity-60">
        <div className="space-y-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral/80">Registered Email</label>
          <input
            type="email"
            disabled
            placeholder="guest@example.com"
            className="input-elegant w-full py-2 text-sm text-neutral cursor-not-allowed"
          />
        </div>

        <button
          type="button"
          disabled
          className="w-full bg-neutral/30 text-neutral cursor-not-allowed font-semibold py-3.5 rounded-sm text-xs tracking-widest uppercase"
        >
          Password Recovery Unavailable
        </button>
      </form>

      {/* Footer link */}
      <div className="text-center text-xs text-warm-gray pt-4 border-t border-neutral/10">
        <div className="flex items-center justify-center gap-2 text-[11px]">
          <div className="w-8 h-px bg-neutral/20" />
          <Link href="/login" className="flex items-center gap-1 text-primary hover:underline font-semibold">
            <ArrowLeft size={12} />
            <span>Return to Sign In</span>
          </Link>
          <div className="w-8 h-px bg-neutral/20" />
        </div>
      </div>
    </div>
  );
}
