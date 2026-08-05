"use client";

import { useState, useCallback } from "react";
import { AdminGuard } from "@/components/auth/AdminGuard";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleCloseMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  const handleToggleMobile = useCallback(() => {
    setMobileOpen((prev) => !prev);
  }, []);

  return (
    <AdminGuard>
      <div className="flex h-screen bg-neutral text-white overflow-hidden antialiased">
        <AdminSidebar
          mobileOpen={mobileOpen}
          onCloseMobile={handleCloseMobile}
        />
        <div className="flex-1 flex flex-col h-full overflow-hidden relative">
          <AdminHeader onToggleMobileMenu={handleToggleMobile} />
          <main className="flex-1 overflow-y-auto p-6 sm:p-8">
            {children}
          </main>
        </div>
      </div>
    </AdminGuard>
  );
}
