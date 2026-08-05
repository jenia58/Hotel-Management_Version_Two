"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, List } from "@phosphor-icons/react";
import { useSession } from "@/lib/auth-client";
import { AdminNotificationPopover } from "./AdminNotificationPopover";

interface AdminHeaderProps {
  onToggleMobileMenu?: () => void;
}

export function AdminHeader({ onToggleMobileMenu }: AdminHeaderProps) {
  const pathname = usePathname();
  const { data: session } = useSession();

  // Dynamic header title based on current admin route
  const getTitle = () => {
    if (pathname.includes("/admin/rooms")) return "Room Management";
    if (pathname.includes("/admin/bookings")) return "Booking Approvals";
    if (pathname.includes("/admin/email-logs")) return "Email Outbox Logs";
    if (pathname.includes("/admin/users")) return "User Directory";
    return "Dashboard Overview";
  };

  return (
    <header className="glass-header h-16 flex items-center justify-between px-6 sm:px-8 shrink-0 z-10 text-white">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden text-white/70 hover:text-white p-2 focus:outline-none"
          aria-label="Open sidebar menu"
        >
          <List size={22} />
        </button>
        <h2 className="text-base sm:text-lg font-serif font-bold tracking-wide">
          {getTitle()}
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <Link
          href="/"
          className="flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold uppercase tracking-wider text-white/80 hover:bg-white/10 hover:border-primary/40 hover:text-primary transition-all"
        >
          <House size={16} />
          <span>Home</span>
        </Link>

        <AdminNotificationPopover />

        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-neutral font-bold text-xs">
          {session?.user.name?.charAt(0) || "A"}
        </div>
      </div>
    </header>
  );
}
