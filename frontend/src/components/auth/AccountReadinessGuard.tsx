"use client";

import { fetchBrowserApi } from "@/lib/api/api-browser";
import { CurrentUserProfile } from "@/types/user";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function AccountReadinessGuard({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<CurrentUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchBrowserApi<{ success: true; message: string; data: CurrentUserProfile }>("/users/me")
      .then((res) => {
        setProfile(res.data);
        if (!res.data.phoneNumberVerified || !res.data.identityConfigured) {
          router.push("/account/setup");
        }
      })
      .catch(() => {
        router.push("/login");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-100">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  if (!profile || !profile.phoneNumberVerified || !profile.identityConfigured) {
    return null;
  }

  return <>{children}</>;
}
