import Image from "next/image";
import Link from "next/link";
import { fetchPublicApi } from "@/lib/api/api-public";
import { PaginatedApiSuccess } from "@/types/api";
import { PublicRoom } from "@/types/room";
import { RoomCard } from "@/components/rooms/RoomCard";
import { AvailabilitySearchBar } from "@/components/rooms/AvailabilitySearchBar";
import { Typewriter } from "@/components/storefront/Typewriter";
import { RevealWrapper } from "@/components/storefront/RevealWrapper";
import { FacilityIcons } from "@/components/storefront/FacilityIcons";
import { siteImages } from "@/data/site-images";

export default async function HomePage() {
  let rooms: PublicRoom[] = [];
  try {
    const res = await fetchPublicApi<PaginatedApiSuccess<PublicRoom>>("/rooms?limit=3");
    rooms = res.data;
  } catch {
    rooms = [];
  }

  return (
    <div className="space-y-24 pb-16 overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative h-screen min-h-160 flex items-center justify-center text-center text-white px-4 overflow-hidden">
        <Image
          src={siteImages.home.hero}
          alt="Lumière Grand luxury heritage hotel at night"
          fill
          priority
          className="object-cover brightness-[0.35]"
        />

        <div className="relative z-10 max-w-4xl mx-auto space-y-6 pt-16">
          <span className="inline-block px-5 py-1.5 rounded-full border border-primary/40 bg-neutral/60 backdrop-blur-md text-primary text-xs font-semibold tracking-widest uppercase">
            Timeless Heritage & Elegance
          </span>
          
          <h1 className="font-serif text-4xl sm:text-6xl font-bold tracking-tight text-white leading-tight">
            <Typewriter />
          </h1>

          <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto font-light leading-relaxed">
            Discover a sanctuary of refined elegance, bespoke service, and extraordinary comfort at Lumière Grand.
          </p>

          <div className="pt-6 max-w-5xl mx-auto text-left">
            <AvailabilitySearchBar />
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2">
          <span className="text-[10px] tracking-[0.3em] uppercase text-white/60">Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-primary to-transparent animate-pulse" />
        </div>
      </section>

      {/* Intro / Heritage Story Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealWrapper className="fade-in grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="line-deco" />
              <span className="text-primary font-semibold text-xs tracking-widest uppercase">
                Sanctuary of Luxury
              </span>
            </div>
            
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-neutral leading-tight">
              A Legacy of Hospitality, Reimagined for the Modern Connoisseur
            </h2>
            
            <p className="text-warm-gray text-base leading-relaxed">
              Nestled in the heart of the historic district, Lumière Grand seamlessly marries architectural majesty with state-of-the-art luxury. Every room, corridor, and courtyard reflects centuries of grand tradition paired with contemporary warmth.
            </p>

            <div className="pt-2">
              <Link
                href="/rooms"
                className="btn-elegant inline-flex items-center gap-3 bg-primary text-neutral px-8 py-3.5 rounded-sm font-semibold text-xs tracking-widest uppercase shadow-md"
              >
                <span>Explore All Suites</span>
                <span>→</span>
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="relative h-112 rounded-xl overflow-hidden shadow-2xl img-zoom">
              <Image
                src={siteImages.home.introSuite}
                alt="Lumière Grand luxury interior"
                fill
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-neutral text-white p-6 rounded-xl border border-white/10 shadow-2xl hidden sm:block max-w-xs space-y-2">
              <div className="flex items-center gap-1 text-primary">
                <span className="font-serif text-lg font-bold">Unrivaled Excellence</span>
              </div>
              <p className="text-xs text-white/70">
                Tailored concierge services, private dining, and bespoke guest experiences.
              </p>
            </div>
          </div>
        </RevealWrapper>
      </section>

      {/* Featured Rooms & Suites Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <RevealWrapper className="fade-in text-center space-y-3">
          <span className="text-primary font-semibold text-xs tracking-widest uppercase">Accommodations</span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold">Featured Rooms & Suites</h2>
          <p className="text-warm-gray max-w-xl mx-auto text-sm">
            Handcrafted luxury designed for tranquil rest, tailored comfort, and unforgettable stays.
          </p>
        </RevealWrapper>

        {rooms.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {rooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-warm-gray text-sm">
            Available suites loading...
          </div>
        )}

        <div className="text-center pt-4">
          <Link
            href="/rooms"
            className="link-underline inline-block font-semibold text-xs tracking-widest uppercase text-primary"
          >
            View Complete Collection →
          </Link>
        </div>
      </section>

      {/* Experience & Amenities Mosaic */}
      <section className="bg-neutral text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <RevealWrapper className="fade-in text-center space-y-4 max-w-2xl mx-auto">
            <span className="text-primary font-semibold text-xs tracking-widest uppercase">Curated Experiences</span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold">World-Class Facilities</h2>
            <p className="text-white/70 text-sm">
              Immerse yourself in sensory indulgence, wellness retreats, and Michelin-inspired gastronomy.
            </p>
          </RevealWrapper>

          {/* Mosaic Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <RevealWrapper className="fade-in group relative h-80 rounded-xl overflow-hidden img-zoom shadow-lg">
              <Image
                src={siteImages.home.experienceDining}
                alt="Fine Dining Gastronomy"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-6 flex flex-col justify-end">
                <span className="text-primary text-xs uppercase tracking-widest mb-1">Gastronomy</span>
                <h3 className="font-serif text-2xl font-bold text-white">Fine Dining Restaurant</h3>
              </div>
            </RevealWrapper>

            <RevealWrapper className="fade-in group relative h-80 rounded-xl overflow-hidden img-zoom shadow-lg">
              <Image
                src={siteImages.home.experienceWellness}
                alt="Spa & Wellness Sanctuary"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-6 flex flex-col justify-end">
                <span className="text-primary text-xs uppercase tracking-widest mb-1">Sanctuary</span>
                <h3 className="font-serif text-2xl font-bold text-white">Spa & Wellness Haven</h3>
              </div>
            </RevealWrapper>

            <RevealWrapper className="fade-in group relative h-80 rounded-xl overflow-hidden img-zoom shadow-lg">
              <Image
                src={siteImages.home.experiencePool}
                alt="Rooftop Infinity Pool"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-6 flex flex-col justify-end">
                <span className="text-primary text-xs uppercase tracking-widest mb-1">Leisure</span>
                <h3 className="font-serif text-2xl font-bold text-white">Rooftop Infinity Pool</h3>
              </div>
            </RevealWrapper>
          </div>

          {/* Client Facility Icons */}
          <FacilityIcons />
        </div>
      </section>

      {/* Honest Guest Experience Section */}
      <section className="max-w-4xl mx-auto px-4 text-center">
        <RevealWrapper className="fade-in space-y-6">
          <span className="text-primary font-semibold text-xs tracking-widest uppercase">
            Guest Experience Preview
          </span>
          <blockquote className="font-serif text-2xl sm:text-3xl italic text-neutral leading-relaxed">
            &ldquo;A sanctuary of timeless elegance — every detail speaks to extraordinary hospitality and quiet luxury.&rdquo;
          </blockquote>
          <div className="flex items-center justify-center gap-3 pt-2">
            <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-primary">
              <Image
                src={siteImages.home.testimonialAvatar}
                alt="Illustrative guest portrait"
                fill
                className="object-cover"
              />
            </div>
            <div className="text-left">
              <p className="text-xs font-semibold text-neutral uppercase tracking-wider">Lumière Grand Experience</p>
              <p className="text-[10px] text-warm-gray uppercase tracking-widest">Heritage Guest Sanctuary</p>
            </div>
          </div>
        </RevealWrapper>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 bg-neutral text-white text-center overflow-hidden">
        <Image
          src={siteImages.shared.ctaBackground}
          alt="Lumière Grand interior"
          fill
          className="object-cover opacity-25"
        />
        <div className="relative z-10 max-w-3xl mx-auto px-4 space-y-6">
          <span className="text-primary font-semibold text-xs tracking-widest uppercase">Reservations Open</span>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold">Begin Your Heritage Journey</h2>
          <p className="text-white/80 text-sm max-w-xl mx-auto">
            Reserve your stay today and experience historic luxury, bespoke concierge service, and serene comfort.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/rooms"
              className="btn-elegant bg-primary text-neutral px-8 py-3.5 rounded-sm font-semibold text-xs tracking-widest uppercase shadow-lg"
            >
              Book Accommodation
            </Link>
            <Link
              href="/contact"
              className="px-8 py-3.5 rounded-sm font-semibold text-xs tracking-widest uppercase border border-white/30 text-white hover:border-primary hover:text-primary transition-colors"
            >
              Contact Concierge
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
