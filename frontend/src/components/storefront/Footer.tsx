"use client";

import Link from "next/link";
import { MapPin, Phone, Envelope, InstagramLogo, FacebookLogo, TwitterLogo } from "@phosphor-icons/react";

export function Footer() {
  return (
    <footer className="bg-neutral text-white pt-16 pb-12 mt-auto border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 mb-12">
        {/* Brand Column (col-span-4) */}
        <div className="lg:col-span-4 space-y-6">
          <Link href="/" className="inline-block">
            <span className="font-serif text-2xl font-bold tracking-wide text-primary">
              Lumière Grand
            </span>
          </Link>
          <p className="text-sm text-white/70 leading-relaxed max-w-sm">
            Experience unparalleled heritage luxury, exquisite dining, and world-class hospitality in the heart of the city.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <a href="#" className="w-10 h-10 rounded-full bg-white/10 hover:bg-primary hover:text-neutral flex items-center justify-center transition-colors" aria-label="Instagram">
              <InstagramLogo size={18} />
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-white/10 hover:bg-primary hover:text-neutral flex items-center justify-center transition-colors" aria-label="Facebook">
              <FacebookLogo size={18} />
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-white/10 hover:bg-primary hover:text-neutral flex items-center justify-center transition-colors" aria-label="Twitter">
              <TwitterLogo size={18} />
            </a>
          </div>
        </div>

        {/* Explore Column (col-span-2) */}
        <div className="lg:col-span-2">
          <h4 className="font-serif font-semibold text-primary mb-4 text-sm tracking-wider uppercase">
            Explore
          </h4>
          <ul className="space-y-2.5 text-xs tracking-wider uppercase text-white/80">
            <li><Link href="/rooms" className="hover:text-primary transition-colors link-underline">Our Suites</Link></li>
            <li><Link href="/gallery" className="hover:text-primary transition-colors link-underline">Gastronomy</Link></li>
            <li><Link href="/gallery" className="hover:text-primary transition-colors link-underline">Wellness & Spa</Link></li>
            <li><Link href="/gallery" className="hover:text-primary transition-colors link-underline">Events</Link></li>
          </ul>
        </div>

        {/* Company Column (col-span-2) */}
        <div className="lg:col-span-2">
          <h4 className="font-serif font-semibold text-primary mb-4 text-sm tracking-wider uppercase">
            Company
          </h4>
          <ul className="space-y-2.5 text-xs tracking-wider uppercase text-white/80">
            <li><Link href="/about" className="hover:text-primary transition-colors link-underline">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-primary transition-colors link-underline">Contact</Link></li>
            <li>
              <span className="cursor-not-allowed text-white/40" title="Coming in a future release">
                Press Kit
              </span>
            </li>
            <li>
              <span className="cursor-not-allowed text-white/40" title="Coming in a future release">
                Sustainability
              </span>
            </li>
          </ul>
        </div>

        {/* Legal Column (col-span-2) */}
        <div className="lg:col-span-2">
          <h4 className="font-serif font-semibold text-primary mb-4 text-sm tracking-wider uppercase">
            Legal
          </h4>
          <ul className="space-y-2.5 text-xs tracking-wider uppercase text-white/80">
            <li><Link href="/privacy" className="hover:text-primary transition-colors link-underline">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-primary transition-colors link-underline">Terms of Service</Link></li>
            <li>
              <span className="cursor-not-allowed text-white/40" title="Coming in a future release">
                Cookie Policy
              </span>
            </li>
          </ul>
        </div>

        {/* Contact Info Column (col-span-2) */}
        <div className="lg:col-span-2">
          <h4 className="font-serif font-semibold text-primary mb-4 text-sm tracking-wider uppercase">
            Contact Us
          </h4>
          <ul className="space-y-3 text-xs text-white/80">
            <li className="flex items-start gap-2.5">
              <MapPin size={16} className="text-primary shrink-0 mt-0.5" />
              <span>124 Heritage Boulevard, Grand City</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone size={16} className="text-primary shrink-0" />
              <span>+1 (800) 555-0199</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Envelope size={16} className="text-primary shrink-0" />
              <span>concierge@lumieregrand.com</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-white/10 text-center text-xs text-white/50 flex flex-col md:flex-row justify-between items-center gap-4">
        <p>© {new Date().getFullYear()} Lumière Grand. All rights reserved.</p>
        <p className="text-white/40 italic font-serif">Crafted with care for every stay.</p>
      </div>
    </footer>
  );
}
