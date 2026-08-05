"use client";

import { signIn, signOut } from "@/lib/auth-client";
import { fetchBrowserApi } from "@/lib/api/api-browser";
import { CurrentUserProfile } from "@/types/user";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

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
    <div className="bg-base-100 p-8 rounded-2xl shadow-xl border border-base-300 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="font-display text-3xl font-bold">Welcome Back</h1>
        <p className="text-sm text-base-content/70">Sign in to manage your bookings and account</p>
      </div>

      {error && (
        <div className="alert alert-error text-xs">
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label text-xs font-semibold uppercase">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input input-bordered w-full"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label className="label text-xs font-semibold uppercase">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input input-bordered w-full"
            placeholder="••••••••"
          />
        </div>

        <div className="text-right">
          <Link href="/forgot-password" className="text-xs text-primary hover:underline">
            Forgot Password?
          </Link>
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary w-full font-semibold">
          {loading ? <span className="loading loading-spinner"></span> : "LOG IN"}
        </button>
      </form>

      <div className="text-center text-xs text-base-content/70 pt-4 border-t border-base-200">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="text-primary font-semibold hover:underline">
          Create Account
        </Link>
      </div>
    </div>
  );
}
