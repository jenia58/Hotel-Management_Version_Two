"use client";

import Image from "next/image";
import { siteImages } from "@/data/site-images";
import { RevealWrapper } from "@/components/storefront/RevealWrapper";
import { Marquee } from "@/components/storefront/Marquee";
import { MapPin, Phone, Envelope, Clock, Sparkle } from "@phosphor-icons/react";

export default function ContactPage() {
  return (
    <div className="space-y-16 pb-16 overflow-x-hidden">
      {/* Hero Header */}
      <section className="bg-neutral text-white pt-24 pb-16 text-center border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 space-y-4">
          <div className="flex items-center justify-center gap-3">
            <div className="line-deco" />
            <span className="text-primary font-semibold text-xs tracking-widest uppercase">
              At Your Service
            </span>
            <div className="line-deco" />
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl font-bold tracking-tight">
            Contact Our Concierge
          </h1>

          <p className="text-white/70 text-sm max-w-xl mx-auto leading-relaxed">
            Whether inquiring about suite reservations, private dining, or customized itineraries, our team is at your disposal.
          </p>
        </div>
      </section>

      {/* Main Split Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealWrapper className="fade-in grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column — Contact Info & Concierge Image (col-span-5) */}
          <div className="lg:col-span-5 space-y-8">
            <div className="relative h-80 rounded-xl overflow-hidden shadow-xl border border-neutral/10 img-zoom">
              <Image
                src={siteImages.contact.hero}
                alt="Lumière Grand Concierge Desk"
                fill
                className="object-cover"
              />
            </div>

            <div className="space-y-6">
              <h2 className="font-serif text-2xl font-bold text-neutral">Get in Touch</h2>
              <p className="text-warm-gray text-sm leading-relaxed">
                Our concierge desk operates continuously to ensure your arrival and stay are seamlessly orchestrated.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <MapPin size={20} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-serif font-semibold text-neutral text-sm">Hotel Location</h3>
                    <p className="text-xs text-warm-gray">124 Heritage Boulevard, Grand City, GC 10001</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Phone size={20} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-serif font-semibold text-neutral text-sm">Direct Phone</h3>
                    <p className="text-xs text-warm-gray">+1 (800) 555-0199</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Envelope size={20} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-serif font-semibold text-neutral text-sm">Email Inquiries</h3>
                    <p className="text-xs text-warm-gray">concierge@lumieregrand.com</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Clock size={20} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-serif font-semibold text-neutral text-sm">Desk Availability</h3>
                    <p className="text-xs text-warm-gray">24 Hours Daily / Concierge Services Always Active</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column — Honest Contact Form (col-span-7) */}
          <div className="lg:col-span-7 bg-neutral text-white p-8 sm:p-10 rounded-2xl shadow-2xl space-y-6">
            <div className="space-y-2">
              <span className="text-primary font-semibold text-xs tracking-widest uppercase">Inquiry Form</span>
              <h2 className="font-serif text-3xl font-bold">Send a Message</h2>
              <p className="text-xs text-white/60">
                Please note: Online messaging endpoint is currently under scheduled maintenance.
              </p>
            </div>

            <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wider font-medium text-white/80">Full Name</label>
                  <input
                    type="text"
                    disabled
                    placeholder="Enter your name"
                    className="input-elegant w-full px-0 py-2 text-sm text-white/50 cursor-not-allowed"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wider font-medium text-white/80">Email Address</label>
                  <input
                    type="email"
                    disabled
                    placeholder="Enter your email"
                    className="input-elegant w-full px-0 py-2 text-sm text-white/50 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs uppercase tracking-wider font-medium text-white/80">Subject / Area of Interest</label>
                <input
                  type="text"
                  disabled
                  placeholder="e.g. Suite Reservation, Private Dining"
                  className="input-elegant w-full px-0 py-2 text-sm text-white/50 cursor-not-allowed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs uppercase tracking-wider font-medium text-white/80">Message</label>
                <textarea
                  rows={4}
                  disabled
                  placeholder="How may our concierge assist you?"
                  className="input-elegant w-full px-0 py-2 text-sm text-white/50 cursor-not-allowed resize-none"
                />
              </div>

              {/* Disabled Submit button with honest notice */}
              <div className="pt-2">
                <button
                  type="button"
                  disabled
                  className="w-full bg-primary/40 text-neutral cursor-not-allowed py-3.5 rounded font-semibold text-xs tracking-widest uppercase"
                >
                  Message Service Coming Soon
                </button>
                <p className="text-[11px] text-white/40 text-center pt-2 italic">
                  For immediate assistance, please contact concierge@lumieregrand.com directly.
                </p>
              </div>
            </form>
          </div>
        </RevealWrapper>
      </section>

      {/* Marquee Strip */}
      <section className="bg-neutral text-white py-12 border-y border-white/10">
        <Marquee>
          <div className="flex items-center gap-4 text-xs tracking-widest uppercase font-semibold text-white/80">
            <Sparkle size={16} className="text-primary" />
            <span>24/7 CONCIERGE DESK</span>
          </div>
          <div className="flex items-center gap-4 text-xs tracking-widest uppercase font-semibold text-white/80">
            <Sparkle size={16} className="text-primary" />
            <span>VALET & PRIVATE TRANSPORT</span>
          </div>
          <div className="flex items-center gap-4 text-xs tracking-widest uppercase font-semibold text-white/80">
            <Sparkle size={16} className="text-primary" />
            <span>EXECUTIVE SUITE ARRANGEMENTS</span>
          </div>
        </Marquee>
      </section>
    </div>
  );
}
