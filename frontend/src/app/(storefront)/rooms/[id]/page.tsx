import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchPublicApi } from "@/lib/api/api-public";
import { ApiSuccess } from "@/types/api";
import { PublicRoom } from "@/types/room";
import { siteImages } from "@/data/site-images";
import { RevealWrapper } from "@/components/storefront/RevealWrapper";
import {
  RoomDetailAmenities,
  RoomDetailPoliciesNotice,
  RoomDetailCapacityBadge,
  RoomDetailBedBadge,
  RoomDetailCheckIcon,
} from "@/components/storefront/RoomDetailClientComponents";

export default async function RoomDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let room: PublicRoom | null = null;
  try {
    const res = await fetchPublicApi<ApiSuccess<PublicRoom>>(`/rooms/${id}`);
    room = res.data;
  } catch {
    notFound();
  }

  if (!room) return notFound();

  const displayImage = room.imageUrl || siteImages.rooms.fallback;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 overflow-x-hidden">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs uppercase tracking-widest text-warm-gray">
        <Link href="/" className="hover:text-primary transition-colors">Home</Link>
        <span className="text-white/40">/</span>
        <Link href="/rooms" className="hover:text-primary transition-colors">Suites</Link>
        <span className="text-white/40">/</span>
        <span className="text-neutral font-semibold">{room.name}</span>
      </nav>

      {/* Header Info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-neutral/10 pb-6">
        <div className="space-y-2">
          <span className="inline-block bg-primary/20 text-neutral text-[10px] font-semibold tracking-widest uppercase px-3 py-1 rounded-full border border-primary/30">
            {room.type}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-neutral">{room.name}</h1>
          <p className="text-xs text-warm-gray tracking-wider uppercase">Room #{room.roomNumber}</p>
        </div>
        <div className="text-right">
          <span className="font-serif text-3xl sm:text-4xl font-bold text-primary">${room.pricePerNight}</span>
          <span className="text-xs text-warm-gray uppercase tracking-wider block">per night ({room.currency})</span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
        {/* Left Column — Image & Room Details (col-span-2) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Primary Room Image */}
          <div className="relative h-96 sm:h-128 rounded-2xl overflow-hidden shadow-2xl border border-neutral/10 img-zoom">
            <Image
              src={displayImage}
              alt={room.name}
              fill
              className="object-cover"
              priority
            />
          </div>

          {/* Description Block */}
          <RevealWrapper className="fade-in bg-white p-8 rounded-2xl border border-neutral/10 shadow-sm space-y-6">
            <div className="space-y-2">
              <span className="text-primary font-semibold text-xs tracking-widest uppercase">Suite Overview</span>
              <h2 className="font-serif text-2xl font-bold text-neutral">Description & Living Space</h2>
            </div>
            <p className="text-warm-gray text-sm sm:text-base leading-relaxed">
              {room.description}
            </p>

            {/* Amenities Grid */}
            <div className="border-t border-neutral/10 pt-6 space-y-4">
              <h3 className="font-serif text-lg font-bold text-neutral">Suite Amenities</h3>
              <RoomDetailAmenities amenities={room.amenities} />
            </div>

            {/* Honest Hotel Policies */}
            <div className="border-t border-neutral/10 pt-6 space-y-3">
              <RoomDetailPoliciesNotice />
              <p className="text-warm-gray text-xs italic">
                Hotel policies will be confirmed during reservation.
              </p>
            </div>
          </RevealWrapper>
        </div>

        {/* Right Column — Sticky Booking Panel */}
        <div className="lg:sticky lg:top-28 space-y-6">
          <div className="bg-neutral text-white p-8 rounded-2xl shadow-2xl border border-white/10 space-y-6">
            <h3 className="font-serif text-2xl font-bold text-center border-b border-white/10 pb-4 text-white">
              Reserve This Suite
            </h3>

            <div className="space-y-4 text-xs tracking-wider uppercase">
              <div className="flex justify-between items-center py-2.5 border-b border-white/10">
                <RoomDetailCapacityBadge capacity={room.capacity} />
              </div>

              <div className="flex justify-between items-center py-2.5 border-b border-white/10">
                <RoomDetailBedBadge beds={room.beds} />
              </div>

              <div className="flex justify-between items-center py-2.5 border-b border-white/10">
                <span className="text-white/70">Required Deposit</span>
                <span className="font-serif text-base font-bold text-primary">$20.00 USD</span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href={`/booking?roomId=${room.id}`}
                className="btn-shimmer w-full bg-primary text-neutral hover:bg-primary/90 transition-colors py-3.5 rounded-sm font-semibold text-xs tracking-widest uppercase text-center block shadow-lg"
              >
                Proceed to Booking →
              </Link>
            </div>

            <div className="space-y-2 text-[11px] text-white/50 pt-2 border-t border-white/10">
              <div className="flex items-center gap-2">
                <RoomDetailCheckIcon />
                <span>Instant Confirmation</span>
              </div>
              <div className="flex items-center gap-2">
                <RoomDetailCheckIcon />
                <span>Secure Payment Recovery Protection</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
