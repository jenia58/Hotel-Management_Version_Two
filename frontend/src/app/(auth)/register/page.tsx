"use client";

import { signUp } from "@/lib/auth-client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft } from "@phosphor-icons/react";

export default function RegisterPage() {
  const [name, setName] = useState("");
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
      const res = await signUp.email({
        name,
        email,
        password,
      });

      if (res.error) {
        setError(res.error.message || "Failed to create account");
      } else {
        router.push("/account/setup");
      }
    } catch {
      setError("Account creation failed. Please check your information.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-up bg-white/90 backdrop-blur-xl p-8 sm:p-10 rounded-2xl shadow-2xl border border-neutral/10 space-y-6 max-w-md w-full mx-auto">
      {/* Header */}
      <div className="text-center space-y-2">
        <span className="text-primary font-semibold text-xs tracking-widest uppercase">Begin Your Journey</span>
        <h1 className="font-serif text-3xl font-bold text-neutral">Create Guest Account</h1>
        <p className="text-xs text-warm-gray">Unlock suite reservations and personalized hospitality</p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md text-center">
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral/80">Full Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-elegant w-full py-2 text-sm text-neutral focus:text-neutral"
            placeholder="John Doe"
          />
        </div>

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
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral/80">Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-elegant w-full py-2 text-sm text-neutral focus:text-neutral"
            placeholder="Minimum 8 characters"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-shimmer w-full bg-primary text-neutral font-semibold py-3.5 rounded-sm text-xs tracking-widest uppercase shadow-md hover:bg-primary/90 transition-colors mt-2"
        >
          {loading ? "CREATING ACCOUNT..." : "REGISTER ACCOUNT"}
        </button>
      </form>

      {/* Footer link */}
      <div className="text-center text-xs text-warm-gray pt-4 border-t border-neutral/10 space-y-3">
        <p>
          Already have an account?{" "}
          <Link href="/login" className="text-primary font-semibold hover:underline">
            Sign In Here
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
