"use client";

import { signIn, signOut } from "@/lib/auth-client";
import { fetchBrowserApi } from "@/lib/api/api-browser";
import { CurrentUserProfile } from "@/types/user";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft } from "@phosphor-icons/react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await signIn.email({
        email,
        password,
      });

      if (res.error) {
        setError(res.error.message || "Invalid credentials");
        setLoading(false);
        return;
      }

      const profileResponse = await fetchBrowserApi<{
        success: true;
        message: string;
        data: CurrentUserProfile;
      }>("/users/me");

      const profile = profileResponse.data;

      if (profile.role === "ADMIN" && profile.status === "ACTIVE") {
        router.replace("/admin/bookings");
        return;
      }

      if (profile.status !== "ACTIVE") {
        await signOut();
        setError("Your account is not currently active.");
        setLoading(false);
        return;
      }

      if (
        profile.role === "USER" &&
        (!profile.phoneNumberVerified || !profile.identityConfigured)
      ) {
        router.replace("/account/setup");
        return;
      }

      if (profile.role === "USER") {
        router.replace("/rooms");
        return;
      }

      await signOut();
      setError("Your account role is not supported.");
    } catch {
      await signOut().catch(() => undefined);
      setError("Unable to complete sign-in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-up bg-white/90 backdrop-blur-xl p-8 sm:p-10 rounded-2xl shadow-2xl border border-neutral/10 space-y-6 max-w-md w-full mx-auto">
      {/* Header */}
      <div className="text-center space-y-2">
        <span className="text-primary font-semibold text-xs tracking-widest uppercase">Welcome Back</span>
        <h1 className="font-serif text-3xl font-bold text-neutral">Sign In to Lumière Grand</h1>
        <p className="text-xs text-warm-gray">Access your bookings and exclusive guest services</p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md text-center">
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral/80">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-elegant w-full py-2 text-sm text-neutral focus:text-neutral"
            placeholder="guest@example.com"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral/80">Password</label>
            <Link href="/forgot-password" className="text-xs text-primary hover:underline font-medium">
              Forgot?
            </Link>
          </div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-elegant w-full py-2 text-sm text-neutral focus:text-neutral"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-shimmer w-full bg-primary text-neutral font-semibold py-3.5 rounded-sm text-xs tracking-widest uppercase shadow-md hover:bg-primary/90 transition-colors mt-2"
        >
          {loading ? "AUTHENTICATING..." : "SIGN IN"}
        </button>
      </form>

      {/* Footer link */}
      <div className="text-center text-xs text-warm-gray pt-4 border-t border-neutral/10 space-y-3">
        <p>
          Don&apos;t have an account yet?{" "}
          <Link href="/register" className="text-primary font-semibold hover:underline">
            Register Here
          </Link>
        </p>

        <div className="flex items-center justify-center gap-2 pt-2 text-[11px]">
          <div className="w-8 h-px bg-neutral/20" />
          <Link href="/" className="flex items-center gap-1 text-warm-gray hover:text-neutral transition-colors">
            <ArrowLeft size={12} />
            <span>Back to Home</span>
          </Link>
          <div className="w-8 h-px bg-neutral/20" />
        </div>
      </div>
    </div>
  );
}
