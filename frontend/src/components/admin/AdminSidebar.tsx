'use client';

import { signOut, useSession } from '@/lib/auth-client';
import {
  Bed,
  CalendarCheck,
  Envelope,
  House,
  SignOut,
  SquaresFour,
  Users,
  X,
} from '@phosphor-icons/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

interface AdminSidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function AdminSidebar({ mobileOpen = false, onCloseMobile }: AdminSidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();

  // Close mobile sidebar when route changes
  useEffect(() => {
    if (onCloseMobile) onCloseMobile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen && onCloseMobile) {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const links = [
    { name: 'Overview', href: '/admin/dashboard', icon: SquaresFour },
    { name: 'Rooms', href: '/admin/rooms', icon: Bed },
    { name: 'Bookings', href: '/admin/bookings', icon: CalendarCheck },
    { name: 'Email Logs', href: '/admin/email-logs', icon: Envelope },
    { name: 'Users', href: '/admin/users', icon: Users },
    { name: 'Website Home', href: '/', icon: House },
  ];

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full p-6 text-white">
      <div>
        {/* Brand & Title */}
        <div className="pb-6 border-b border-white/10 flex items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold tracking-wide text-white">
              Lumière Grand
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-4 h-px bg-primary" />
              <span className="text-[10px] tracking-[0.25em] uppercase text-warm-gray font-semibold">
                Admin Panel
              </span>
            </div>
          </div>
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="lg:hidden text-white/60 hover:text-white p-1"
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5 mt-6">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link flex items-center gap-3.5 px-4 py-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                  isActive
                    ? 'active text-primary bg-primary/10'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={20} className={isActive ? 'text-primary' : 'text-white/60'} />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Card & Sign Out */}
      <div className="pt-6 border-t border-white/10 space-y-4">
        <div className="glass-panel rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-linear-to-br from-primary to-accent flex items-center justify-center text-neutral font-bold text-xs">
              {session?.user.name?.charAt(0) || 'A'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">
                {session?.user.name || 'Admin User'}
              </p>
              <p className="text-[10px] text-warm-gray truncate">
                {session?.user.email || 'admin@lumiere.com'}
              </p>
            </div>
          </div>
          <button
            onClick={() => signOut()}
            className="flex items-center justify-center gap-2 w-full py-2 rounded border border-red-500/20 text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all text-[11px] font-semibold tracking-wider uppercase"
          >
            <SignOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 h-full glass-panel flex-col shrink-0 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onCloseMobile} />
          <aside className="relative w-64 h-full bg-neutral glass-panel flex flex-col z-10 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
