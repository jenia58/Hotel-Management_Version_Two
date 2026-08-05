"use client";

import Link from "next/link";
import { useSession, signOut } from "@/lib/auth-client";

export function Navbar() {
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-base-300/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-display text-2xl font-bold tracking-tight text-primary">LUMIÈRE GRAND</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 font-medium text-sm tracking-wide">
          <Link href="/" className="hover:text-primary transition-colors">HOME</Link>
          <Link href="/rooms" className="hover:text-primary transition-colors">ROOMS & SUITES</Link>
          <Link href="/about" className="hover:text-primary transition-colors">ABOUT</Link>
          <Link href="/gallery" className="hover:text-primary transition-colors">GALLERY</Link>
          <Link href="/contact" className="hover:text-primary transition-colors">CONTACT</Link>
        </nav>

        <div className="flex items-center gap-4">
          {session ? (
            <div className="dropdown dropdown-end">
              <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar placeholder">
                <div className="bg-primary/20 text-primary rounded-full w-10 border border-primary/30">
                  <span className="text-sm font-semibold">{session.user.name?.charAt(0) || "U"}</span>
                </div>
              </div>
              <ul tabIndex={0} className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow-lg border border-base-300">
                <li className="menu-title px-4 py-2 border-b border-base-200">
                  <span className="font-semibold text-base-content">{session.user.name}</span>
                  <span className="text-xs text-base-content/60">{session.user.email}</span>
                </li>
                <li><Link href="/account/setup">Account Setup</Link></li>
                <li><Link href="/admin/bookings">Admin Portal</Link></li>
                <li><button onClick={() => signOut()}>Sign Out</button></li>
              </ul>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login" className="btn btn-ghost btn-sm font-medium">LOG IN</Link>
              <Link href="/register" className="btn btn-primary btn-sm px-4">BOOK NOW</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
