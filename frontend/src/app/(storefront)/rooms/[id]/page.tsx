import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchPublicApi } from "@/lib/api/api-public";
import { ApiSuccess } from "@/types/api";
import { PublicRoom } from "@/types/room";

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

  const displayImage = room.imageUrl || "/images/bilderboken-rlwE8f8anOc-unsplash.jpg";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-base-300 pb-6">
        <div>
          <div className="badge badge-primary font-medium mb-2">{room.type}</div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">{room.name}</h1>
          <p className="text-sm text-base-content/60 mt-1">Room #{room.roomNumber}</p>
        </div>
        <div className="text-right">
          <span className="font-display text-3xl font-bold text-primary">${room.pricePerNight}</span>
          <span className="text-xs text-base-content/60 block">per night ({room.currency})</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div className="relative h-100 sm:h-125 rounded-2xl overflow-hidden shadow-xl border border-base-300">
            <Image src={displayImage} alt={room.name} fill className="object-cover" priority />
          </div>

          <div className="bg-base-200 p-8 rounded-2xl border border-base-300 space-y-6">
            <h2 className="font-display text-2xl font-bold">Room Description</h2>
            <p className="text-base-content/80 text-sm sm:text-base leading-relaxed">{room.description}</p>

            <div className="border-t border-base-300 pt-6 space-y-4">
              <h3 className="font-display text-lg font-bold">Room Amenities</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {room.amenities.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs font-medium text-base-content/80 bg-base-100 px-3 py-2 rounded-lg border border-base-300">
                    <span>✨</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-base-100 p-6 rounded-2xl border border-base-300 shadow-xl space-y-6">
            <h3 className="font-display text-xl font-bold text-center border-b border-base-200 pb-4">
              Reserve This Suite
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-base-200">
                <span className="text-base-content/70">Max Guests</span>
                <span className="font-semibold">{room.capacity} Persons</span>
              </div>
              <div className="flex justify-between py-2 border-b border-base-200">
                <span className="text-base-content/70">Beds</span>
                <span className="font-semibold">{room.beds} Bed{room.beds > 1 ? "s" : ""}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-base-200">
                <span className="text-base-content/70">Required Deposit</span>
                <span className="font-semibold text-primary">$20.00 USD</span>
              </div>
            </div>

            <Link href={`/booking?roomId=${room.id}`} className="btn btn-primary w-full font-semibold shadow-md">
              PROCEED TO BOOKING
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
