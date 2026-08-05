"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import { List, X } from "@phosphor-icons/react";

export function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const navClasses = "bg-[#0F0F0F] border-b border-white/10 shadow-xl text-white";

  const navLinks = [
    { name: "HOME", href: "/" },
    { name: "ROOMS & SUITES", href: "/rooms" },
    { name: "ABOUT", href: "/about" },
    { name: "GALLERY", href: "/gallery" },
    { name: "CONTACT", href: "/contact" },
  ];

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${navClasses}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="font-serif text-2xl font-bold tracking-wide text-white group-hover:text-primary transition-colors">
            Lumière Grand
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 font-medium text-xs tracking-widest uppercase">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors link-underline ${
                  isActive ? "text-primary font-semibold" : "text-white/80 hover:text-primary"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Action Controls & Session */}
        <div className="flex items-center gap-4">
          {session ? (
            <div className="dropdown dropdown-end">
              <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar placeholder border border-primary/40">
                <div className="bg-primary/20 text-primary rounded-full w-10 flex items-center justify-center">
                  <span className="text-sm font-semibold">{session.user.name?.charAt(0) || "U"}</span>
                </div>
              </div>
              <ul tabIndex={0} className="menu menu-sm dropdown-content bg-neutral text-neutral-content rounded-box z-50 mt-3 w-56 p-3 shadow-xl border border-white/10 space-y-1">
                <li className="menu-title px-3 py-2 border-b border-white/10">
                  <span className="font-semibold text-white">{session.user.name}</span>
                  <span className="text-xs text-white/60">{session.user.email}</span>
                </li>
                <li><Link href="/account/setup" className="py-2 hover:text-primary">Account Setup</Link></li>
                {(session?.user as { role?: string })?.role === "ADMIN" && (
                  <li><Link href="/admin/dashboard" className="py-2 hover:text-primary">Admin Portal</Link></li>
                )}
                <li><button onClick={() => signOut()} className="py-2 text-red-400 hover:text-red-300">Sign Out</button></li>
              </ul>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-4">
              <Link href="/login" className="text-xs tracking-widest uppercase text-white/90 hover:text-primary font-medium px-3 py-2 transition-colors">
                LOG IN
              </Link>
              <Link href="/register" className="btn-shimmer bg-primary text-neutral font-semibold text-xs tracking-widest uppercase px-6 py-2.5 rounded-sm shadow-md hover:bg-primary/90 transition-colors">
                BOOK NOW
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-white hover:text-primary focus:outline-none"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <List size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-down Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-neutral/95 backdrop-blur-xl border-b border-white/10 px-4 pt-4 pb-6 space-y-4">
          <nav className="flex flex-col space-y-3 font-medium text-xs tracking-widest uppercase">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`py-2 px-3 rounded transition-colors ${
                    isActive ? "bg-primary/10 text-primary font-semibold" : "text-white/80 hover:text-primary hover:bg-white/5"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>
          {!session && (
            <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
              <Link href="/login" className="btn btn-outline btn-primary btn-sm text-xs tracking-widest w-full">
                LOG IN
              </Link>
              <Link href="/register" className="btn btn-primary text-neutral btn-sm text-xs tracking-widest w-full">
                BOOK NOW
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
