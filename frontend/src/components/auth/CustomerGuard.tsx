"use client";

import { fetchBrowserApi } from "@/lib/api/api-browser";
import { CurrentUserProfile } from "@/types/user";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function CustomerGuard({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<CurrentUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchBrowserApi<{ success: true; message: string; data: CurrentUserProfile }>("/users/me")
      .then((res) => {
        setProfile(res.data);
        if (res.data.role === "ADMIN" || res.data.role === "SUPER_ADMIN") {
          router.push("/admin/bookings");
        } else if (res.data.status !== "ACTIVE") {
          router.push("/login");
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

  if (!profile || profile.role !== "CUSTOMER") {
    return null;
  }

  return <>{children}</>;
}
