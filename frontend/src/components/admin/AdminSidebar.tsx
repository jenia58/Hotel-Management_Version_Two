"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/lib/auth-client";

export function AdminSidebar() {
  const pathname = usePathname();

  const links = [
    { name: "Room Management", href: "/admin/rooms", icon: "🏨" },
    { name: "Booking Approvals", href: "/admin/bookings", icon: "📋" },
    { name: "Email Outbox Logs", href: "/admin/email-logs", icon: "✉️" },
    { name: "Dashboard Shell", href: "/admin/dashboard", icon: "📊" },
  ];

  return (
    <aside className="w-64 bg-neutral text-neutral-content flex flex-col min-h-screen border-r border-neutral-content/10">
      <div className="p-6 border-b border-neutral-content/10">
        <Link href="/" className="font-display text-xl font-bold tracking-tight text-primary">
          LUMIÈRE ADMIN
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {links.map((link) => {
          const isActive = pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-primary-content font-semibold"
                  : "hover:bg-neutral-content/10 text-neutral-content/80 hover:text-neutral-content"
              }`}
            >
              <span>{link.icon}</span>
              <span>{link.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-neutral-content/10">
        <button
          onClick={() => signOut()}
          className="w-full btn btn-ghost btn-sm text-error hover:bg-error/10 justify-start"
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
}
