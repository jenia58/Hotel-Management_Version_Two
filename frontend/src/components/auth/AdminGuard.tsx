"use client";

import { fetchBrowserApi } from "@/lib/api/api-browser";
import { signOut } from "@/lib/auth-client";
import { CurrentUserProfile } from "@/types/user";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<CurrentUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchBrowserApi<{ success: true; message: string; data: CurrentUserProfile }>("/users/me")
      .then(async (res) => {
        setProfile(res.data);
        if (res.data.role !== "ADMIN" || res.data.status !== "ACTIVE") {
          if (res.data.status !== "ACTIVE") {
            await signOut().catch(() => {});
            router.replace("/login");
          } else {
            router.replace("/");
          }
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

  if (!profile || profile.role !== "ADMIN" || profile.status !== "ACTIVE") {
    return null;
  }

  return <>{children}</>;
}
