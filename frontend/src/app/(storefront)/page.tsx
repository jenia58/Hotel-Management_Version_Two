import Image from "next/image";
import Link from "next/link";
import { fetchPublicApi } from "@/lib/api/api-public";
import { PaginatedApiSuccess } from "@/types/api";
import { PublicRoom } from "@/types/room";
import { RoomCard } from "@/components/rooms/RoomCard";
import { AvailabilitySearchBar } from "@/components/rooms/AvailabilitySearchBar";

export default async function HomePage() {
  let rooms: PublicRoom[] = [];
  try {
    const res = await fetchPublicApi<PaginatedApiSuccess<PublicRoom>>("/rooms?limit=3");
    rooms = res.data;
  } catch {
    rooms = [];
  }

  return (
    <div className="space-y-24 pb-16">
      {/* Hero Section */}
      <section className="relative h-[85vh] min-h-150 flex items-center justify-center text-center text-neutral-content px-4 overflow-hidden">
        <Image
          src="/images/bilderboken-rlwE8f8anOc-unsplash.jpg"
          alt="Lumière Grand Luxury Heritage Hotel"
          fill
          priority
          className="object-cover brightness-[0.4]"
        />

        <div className="relative z-10 max-w-4xl mx-auto space-y-6">
          <span className="inline-block px-4 py-1.5 rounded-full border border-primary/40 bg-neutral/60 backdrop-blur-md text-primary text-xs font-semibold tracking-widest uppercase">
            Timeless Heritage & Elegance
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-white leading-tight">
            Where Historic Charm Meets Unrivaled Luxury
          </h1>
          <p className="text-lg sm:text-xl text-neutral-content/80 max-w-2xl mx-auto font-light leading-relaxed">
            Discover a sanctuary of refined elegance, bespoke service, and extraordinary comfort at Lumière Grand.
          </p>

          <div className="pt-6 max-w-5xl mx-auto text-left">
            <AvailabilitySearchBar />
          </div>
        </div>
      </section>

      {/* Featured Rooms Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3">
          <span className="text-primary font-semibold text-xs tracking-widest uppercase">Accommodations</span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold">Featured Rooms & Suites</h2>
          <p className="text-base-content/70 max-w-xl mx-auto text-sm">
            Handcrafted luxury designed for tranquil rest, tailored comfort, and unforgettable stays.
          </p>
        </div>

        {rooms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {rooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-base-200 rounded-2xl border border-base-300">
            <p className="text-base-content/70 text-sm">Rooms catalog is currently being updated.</p>
          </div>
        )}

        <div className="text-center pt-4">
          <Link href="/rooms" className="btn btn-primary px-8 font-semibold">
            EXPLORE ALL SUITES
          </Link>
        </div>
      </section>

      {/* Heritage Story Section */}
      <section className="bg-base-200 py-20 border-y border-base-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-primary font-semibold text-xs tracking-widest uppercase">Our Heritage</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
              A Century of Distinguished Hospitality
            </h2>
            <p className="text-base-content/80 text-sm sm:text-base leading-relaxed">
              Established in 1924, Lumière Grand stands as an architectural masterpiece. Over decades, we have hosted world leaders, artists, and discerning travelers who appreciate classic sophistication blended with modern luxury.
            </p>
            <div className="pt-4">
              <Link href="/about" className="btn btn-outline btn-primary font-medium">
                DISCOVER OUR STORY
              </Link>
            </div>
          </div>

          <div className="relative h-112.5 rounded-2xl overflow-hidden shadow-2xl border border-base-300">
            <Image
              src="/images/2.jpg"
              alt="Lumière Grand Architecture"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
