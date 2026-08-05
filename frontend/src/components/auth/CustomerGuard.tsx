"use client";

import { fetchBrowserApi } from "@/lib/api/api-browser";
import { signOut } from "@/lib/auth-client";
import { CurrentUserProfile } from "@/types/user";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function CustomerGuard({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<CurrentUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchBrowserApi<{ success: true; message: string; data: CurrentUserProfile }>("/users/me")
      .then(async (res) => {
        setProfile(res.data);
        if (res.data.role === "ADMIN" && res.data.status === "ACTIVE") {
          router.replace("/admin/bookings");
        } else if (res.data.role !== "USER" || res.data.status !== "ACTIVE") {
          await signOut().catch(() => {});
          router.replace("/login");
        }
      })
      .catch(async () => {
        await signOut().catch(() => {});
        router.replace("/login");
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

  if (!profile || profile.role !== "USER" || profile.status !== "ACTIVE") {
    return null;
  }

  return <>{children}</>;
}
