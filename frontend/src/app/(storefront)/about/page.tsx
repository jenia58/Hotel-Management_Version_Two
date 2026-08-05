"use client";

import Image from "next/image";
import Link from "next/link";
import { RevealWrapper } from "@/components/storefront/RevealWrapper";
import { siteImages } from "@/data/site-images";

export default function AboutPage() {
  const teamMembers = [
    {
      image: siteImages.about.teamPlaceholder1,
      role: "Leadership Team",
      label: "Illustrative leadership profile",
    },
    {
      image: siteImages.about.teamPlaceholder2,
      role: "Hospitality Management",
      label: "Illustrative management profile",
    },
    {
      image: siteImages.about.teamPlaceholder3,
      role: "Culinary Director",
      label: "Illustrative culinary profile",
    },
    {
      image: siteImages.about.teamPlaceholder4,
      role: "Concierge Operations",
      label: "Illustrative concierge profile",
    },
  ];

  return (
    <div className="space-y-24 pb-16 overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative h-[70vh] min-h-128 flex items-center justify-center text-center text-white px-4 overflow-hidden">
        <Image
          src={siteImages.about.hero}
          alt="Lumière Grand mountain resort exterior"
          fill
          priority
          className="object-cover brightness-[0.35]"
        />

        <div className="relative z-10 max-w-4xl mx-auto space-y-6 pt-12">
          <div className="flex items-center justify-center gap-3">
            <div className="line-deco" />
            <span className="text-primary font-semibold text-xs tracking-widest uppercase">
              Our Legacy
            </span>
            <div className="line-deco" />
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl font-bold tracking-tight text-white leading-tight">
            Where Heritage Meets Modern Mastery
          </h1>

          <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto font-light leading-relaxed">
            Discover our rich lineage, refined philosophy, and dedication to timeless hospitality.
          </p>

          <div className="pt-4 flex justify-center gap-4">
            <Link
              href="/rooms"
              className="btn-elegant bg-primary text-neutral px-8 py-3 rounded-sm font-semibold text-xs tracking-widest uppercase shadow-md"
            >
              Explore Suites
            </Link>
            <Link
              href="/contact"
              className="px-8 py-3 rounded-sm font-semibold text-xs tracking-widest uppercase border border-white/30 text-white hover:border-primary hover:text-primary transition-colors"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealWrapper className="fade-in grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="line-deco" />
              <span className="text-primary font-semibold text-xs tracking-widest uppercase">
                The Heritage Story
              </span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-neutral leading-tight">
              An Architectural Treasure Restored for Refined Stays
            </h2>

            <p className="text-warm-gray text-base leading-relaxed">
              Lumière Grand stands as an enduring emblem of grand architecture and thoughtful restoration. Originally crafted to host dignitaries and international travelers, our property retains its historical majesty while delivering state-of-the-art comforts.
            </p>

            <blockquote className="border-l-2 border-primary pl-4 py-2 font-serif text-lg italic text-neutral bg-primary/5 rounded-r">
              &ldquo;We believe true luxury lies in authentic heritage, warm attentiveness, and quiet, unhurried moments.&rdquo;
            </blockquote>

            <p className="text-warm-gray text-sm leading-relaxed">
              From our hand-carved stone archways to our curated vintage cellars and wellness sanctuaries, every corner invites guests to pause and experience sanctuary.
            </p>
          </div>

          {/* Staggered Image Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="relative h-64 rounded-xl overflow-hidden shadow-lg img-zoom">
                <Image
                  src={siteImages.about.storyLeft}
                  alt="Heritage Hotel Facade"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
            <div className="space-y-4 pt-8">
              <div className="relative h-48 rounded-xl overflow-hidden shadow-lg img-zoom">
                <Image
                  src={siteImages.about.storyRightTop}
                  alt="Hotel Corridor Interior"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="relative h-48 rounded-xl overflow-hidden shadow-lg img-zoom">
                <Image
                  src={siteImages.about.storyRightBottom}
                  alt="Hotel Suite Detail"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </RevealWrapper>
      </section>

      {/* Philosophy Section */}
      <section className="bg-neutral text-white py-24 bg-elegant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <RevealWrapper className="fade-in text-center space-y-4 max-w-2xl mx-auto">
            <span className="text-primary font-semibold text-xs tracking-widest uppercase">Pillars of Excellence</span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold">Our Core Philosophy</h2>
            <p className="text-white/70 text-sm">
              Four principles guiding every experience, detail, and interaction across our sanctuary.
            </p>
          </RevealWrapper>

          {/* Numbered Image Grid (01 - 04) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <RevealWrapper className="fade-in space-y-4">
              <div className="relative h-72 rounded-xl overflow-hidden img-zoom shadow-md">
                <Image
                  src={siteImages.about.philosophyFeature}
                  alt="Craftsmanship & Detail"
                  fill
                  className="object-cover"
                />
                <span className="absolute top-4 left-4 font-serif text-3xl font-bold text-primary">01</span>
              </div>
              <h3 className="font-serif text-xl font-bold text-white">Artisanal Craftsmanship</h3>
              <p className="text-xs text-white/70 leading-relaxed">
                Hand-selected textures, bespoke furnishings, and meticulous attention to every tactile surface.
              </p>
            </RevealWrapper>

            <RevealWrapper className="fade-in space-y-4">
              <div className="relative h-72 rounded-xl overflow-hidden img-zoom shadow-md">
                <Image
                  src={siteImages.about.philosophySide}
                  alt="Bespoke Service"
                  fill
                  className="object-cover"
                />
                <span className="absolute top-4 left-4 font-serif text-3xl font-bold text-primary">02</span>
              </div>
              <h3 className="font-serif text-xl font-bold text-white">Intuitive Attentiveness</h3>
              <p className="text-xs text-white/70 leading-relaxed">
                Warm, discreet concierge service tailored seamlessly to each guest&apos;s preferences.
              </p>
            </RevealWrapper>

            <RevealWrapper className="fade-in space-y-4">
              <div className="relative h-72 rounded-xl overflow-hidden img-zoom shadow-md">
                <Image
                  src={siteImages.about.philosophyBottomLeft}
                  alt="Tranquil Sanctuary"
                  fill
                  className="object-cover"
                />
                <span className="absolute top-4 left-4 font-serif text-3xl font-bold text-primary">03</span>
              </div>
              <h3 className="font-serif text-xl font-bold text-white">Quiet Sanctuary</h3>
              <p className="text-xs text-white/70 leading-relaxed">
                A serene atmosphere designed for rest, acoustic calm, and undisturbed rejuvenation.
              </p>
            </RevealWrapper>

            <RevealWrapper className="fade-in space-y-4">
              <div className="relative h-72 rounded-xl overflow-hidden img-zoom shadow-md">
                <Image
                  src={siteImages.about.philosophyBottomRight}
                  alt="Enduring Lineage"
                  fill
                  className="object-cover"
                />
                <span className="absolute top-4 left-4 font-serif text-3xl font-bold text-primary">04</span>
              </div>
              <h3 className="font-serif text-xl font-bold text-white">Enduring Lineage</h3>
              <p className="text-xs text-white/70 leading-relaxed">
                Honoring historic roots while continuously elevating luxury standards for discerning guests.
              </p>
            </RevealWrapper>
          </div>
        </div>
      </section>

      {/* Team / Leadership Section — Honest Illustrative Labels */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <RevealWrapper className="fade-in text-center space-y-3 max-w-xl mx-auto">
          <span className="text-primary font-semibold text-xs tracking-widest uppercase">Leadership & Hospitality</span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold">The Team Behind Your Stay</h2>
          <p className="text-warm-gray text-sm">
            Dedicated professionals committed to delivering unforgettable hospitality.
          </p>
        </RevealWrapper>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {teamMembers.map((member, idx) => (
            <RevealWrapper key={idx} className="fade-in card-lift bg-white rounded-xl overflow-hidden shadow-md border border-neutral/10 p-4 text-center space-y-3">
              <div className="relative h-64 rounded-lg overflow-hidden img-zoom">
                <Image
                  src={member.image}
                  alt={member.label}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-lg font-bold text-neutral">{member.role}</h3>
                <p className="text-xs text-primary font-medium uppercase tracking-wider">{member.label}</p>
                <p className="text-[10px] text-warm-gray/60 italic pt-1">
                  Real staff information will be added later
                </p>
              </div>
            </RevealWrapper>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-neutral py-16 text-center">
        <div className="max-w-4xl mx-auto px-4 space-y-6">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold">Experience Lumière Grand</h2>
          <p className="text-neutral/80 text-sm max-w-xl mx-auto">
            Book your suite today and discover historic luxury in the heart of the city.
          </p>
          <div>
            <Link
              href="/rooms"
              className="inline-block bg-neutral text-white px-8 py-3.5 rounded-sm font-semibold text-xs tracking-widest uppercase hover:bg-neutral/90 transition-colors shadow-lg"
            >
              Reserve Accommodation
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
