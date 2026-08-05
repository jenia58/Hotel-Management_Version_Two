"use client";

import { fetchBrowserApi } from "@/lib/api/api-browser";
import { CurrentUserProfile } from "@/types/user";
import { useEffect, useState } from "react";

export default function AccountSetupPage() {
  const [profile, setProfile] = useState<CurrentUserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Phone OTP State
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [phoneMessage, setPhoneMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [phoneLoading, setPhoneLoading] = useState(false);

  // NID Identity State
  const [nidNumber, setNidNumber] = useState("");
  const [holderName, setHolderName] = useState("");
  const [nidMessage, setNidMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [nidLoading, setNidLoading] = useState(false);

  const loadProfile = () => {
    fetchBrowserApi<{ success: true; message: string; data: CurrentUserProfile }>("/users/me")
      .then((res) => {
        setProfile(res.data);
        if (res.data.phoneNumber) setPhoneNumber(res.data.phoneNumber);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneMessage(null);
    setPhoneLoading(true);

    const cleanPhone = phoneNumber.replace(/[\s\-\(\)]/g, "");

    try {
      await fetchBrowserApi("/users/me/phone/send-otp", {
        method: "POST",
        body: JSON.stringify({ phoneNumber: cleanPhone }),
      });
      setOtpSent(true);
      setPhoneMessage({ type: "success", text: "OTP code sent to your phone." });
    } catch (err: unknown) {
      setPhoneMessage({ type: "error", text: (err as Error).message || "Failed to send OTP code." });
    } finally {
      setPhoneLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneMessage(null);
    setPhoneLoading(true);

    const cleanPhone = phoneNumber.replace(/[\s\-\(\)]/g, "");

    try {
      await fetchBrowserApi("/users/me/phone/verify", {
        method: "POST",
        body: JSON.stringify({ phoneNumber: cleanPhone, code: otpCode }),
      });
      setPhoneMessage({ type: "success", text: "Phone number verified successfully!" });
      loadProfile();
    } catch (err: unknown) {
      setPhoneMessage({ type: "error", text: (err as Error).message || "Invalid OTP code." });
    } finally {
      setPhoneLoading(false);
    }
  };

  const handleNidSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNidMessage(null);
    setNidLoading(true);

    try {
      await fetchBrowserApi("/users/me/identity", {
        method: "PATCH",
        body: JSON.stringify({ nidNumber, nidHolderName: holderName }),
      });
      setNidMessage({ type: "success", text: "NID identity verified and configured successfully!" });
      loadProfile();
    } catch (err: unknown) {
      setNidMessage({ type: "error", text: (err as Error).message || "NID verification failed." });
    } finally {
      setNidLoading(false);
    }
  };

  const handleBypass = async () => {
    setPhoneMessage(null);
    setNidMessage(null);
    try {
      await fetchBrowserApi("/users/me/identity/bypass", { method: "POST" });
      setPhoneMessage({ type: "success", text: "⚡ Test Mode: Phone & NID verification bypassed successfully!" });
      loadProfile();
    } catch (err: unknown) {
      setPhoneMessage({ type: "error", text: (err as Error).message || "Failed to bypass verification." });
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-10 py-6">
      <div className="border-b border-base-300 pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Account Readiness & Identity Setup</h1>
          <p className="text-sm text-base-content/70 mt-1">
            Verify your phone number and National ID (NID) to unlock room bookings and reservations.
          </p>
        </div>
        {(!profile?.phoneNumberVerified || !profile?.identityConfigured) && (
          <button
            type="button"
            onClick={handleBypass}
            className="btn btn-warning btn-sm gap-2 font-semibold text-xs uppercase tracking-wider shadow-md shrink-0"
          >
            <span>⚡ Dev Test: One-Click Bypass</span>
          </button>
        )}
      </div>

      {/* Step 1: Phone Verification */}
      <div className="bg-base-100 p-8 rounded-2xl border border-base-300 shadow-md space-y-6">
        <div className="flex justify-between items-center border-b border-base-200 pb-4">
          <div>
            <h2 className="font-display text-xl font-bold">Step 1: Phone Verification</h2>
            <p className="text-xs text-base-content/60">Required for booking notifications and SMS verification</p>
          </div>
          {profile?.phoneNumberVerified ? (
            <span className="badge badge-success font-medium">✓ Verified</span>
          ) : (
            <span className="badge badge-warning font-medium">Action Required</span>
          )}
        </div>

        {phoneMessage && (
          <div className={`alert ${phoneMessage.type === "success" ? "alert-success" : "alert-error"} text-xs`}>
            <span>{phoneMessage.text}</span>
          </div>
        )}

        {!profile?.phoneNumberVerified ? (
          <div className="space-y-4">
            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-2">
                <div className="flex gap-3">
                  <input
                    type="text"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="input input-bordered flex-1"
                    placeholder="+8801933268979"
                  />
                  <button type="submit" disabled={phoneLoading} className="btn btn-primary">
                    {phoneLoading ? <span className="loading loading-spinner"></span> : "Send OTP Code"}
                  </button>
                </div>
                <p className="text-[11px] text-base-content/60">
                  Enter in international format with country code (e.g. <code>+8801933268979</code> or <code>+14155552671</code>).
                </p>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="flex gap-3">
                  <input
                    type="text"
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="input input-bordered flex-1"
                    placeholder="Enter 6-digit OTP"
                  />
                  <button type="submit" disabled={phoneLoading} className="btn btn-primary">
                    {phoneLoading ? <span className="loading loading-spinner"></span> : "Verify OTP"}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="text-xs text-primary hover:underline"
                >
                  Change phone number
                </button>
              </form>
            )}
          </div>
        ) : (
          <p className="text-sm text-base-content/80">
            Phone number <strong>{profile.phoneNumber}</strong> is verified.
          </p>
        )}
      </div>

      {/* Step 2: Protected NID Identity */}
      <div className="bg-base-100 p-8 rounded-2xl border border-base-300 shadow-md space-y-6">
        <div className="flex justify-between items-center border-b border-base-200 pb-4">
          <div>
            <h2 className="font-display text-xl font-bold">Step 2: NID Identity Verification</h2>
            <p className="text-xs text-base-content/60">Encrypted AES-256-GCM verification for room check-in eligibility</p>
          </div>
          {profile?.identityConfigured ? (
            <span className="badge badge-success font-medium">✓ Configured</span>
          ) : (
            <span className="badge badge-warning font-medium">Action Required</span>
          )}
        </div>

        {nidMessage && (
          <div className={`alert ${nidMessage.type === "success" ? "alert-success" : "alert-error"} text-xs`}>
            <span>{nidMessage.text}</span>
          </div>
        )}

        {!profile?.identityConfigured ? (
          <form onSubmit={handleNidSubmit} className="space-y-4">
            {!profile?.phoneNumberVerified && (
              <div className="alert alert-warning text-xs mb-4">
                You must complete Phone Verification (Step 1) before configuring your NID identity.
              </div>
            )}
            <div>
              <label className="label text-xs font-semibold uppercase">NID Number</label>
              <input
                type="text"
                required
                disabled={!profile?.phoneNumberVerified}
                value={nidNumber}
                onChange={(e) => setNidNumber(e.target.value)}
                className="input input-bordered w-full"
                placeholder="10 to 17 digit NID"
              />
            </div>
            <div>
              <label className="label text-xs font-semibold uppercase">Holder Name (as on NID)</label>
              <input
                type="text"
                required
                disabled={!profile?.phoneNumberVerified}
                value={holderName}
                onChange={(e) => setHolderName(e.target.value)}
                className="input input-bordered w-full"
                placeholder="JOHN DOE"
              />
            </div>
            <button
              type="submit"
              disabled={nidLoading || !profile?.phoneNumberVerified}
              className="btn btn-primary w-full font-semibold"
            >
              {nidLoading ? <span className="loading loading-spinner"></span> : "SAVE & ENCRYPT NID IDENTITY"}
            </button>
          </form>
        ) : (
          <p className="text-sm text-base-content/80">
            NID Identity is configured and encrypted. You are fully eligible for room reservations.
          </p>
        )}
      </div>
    </div>
  );
}
