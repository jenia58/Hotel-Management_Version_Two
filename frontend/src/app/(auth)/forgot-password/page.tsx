import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <div className="bg-base-100 p-8 rounded-2xl shadow-xl border border-base-300 space-y-6 text-center">
      <div className="space-y-2">
        <div className="text-4xl">🔐</div>
        <h1 className="font-display text-2xl font-bold">Password Reset</h1>
      </div>

      <div className="alert alert-info text-xs text-left">
        <span>Password reset via email is not available in the current release. Please contact hotel support or front desk concierge for assistance.</span>
      </div>

      <div className="pt-4 border-t border-base-200">
        <Link href="/login" className="btn btn-outline btn-sm">
          Return to Login
        </Link>
      </div>
    </div>
  );
}
