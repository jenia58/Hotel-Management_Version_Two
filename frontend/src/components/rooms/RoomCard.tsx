import Image from "next/image";
import Link from "next/link";
import { PublicRoom } from "@/types/room";

export function RoomCard({ room }: { room: PublicRoom }) {
  const displayImage = room.imageUrl || "/images/bilderboken-rlwE8f8anOc-unsplash.jpg";

  return (
    <div className="card bg-base-100 shadow-md hover:shadow-xl transition-all duration-300 border border-base-300 group overflow-hidden">
      <figure className="relative h-64 w-full overflow-hidden">
        <Image
          src={displayImage}
          alt={room.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute top-4 right-4 badge badge-primary font-medium shadow-sm">
          {room.type}
        </div>
      </figure>
      <div className="card-body p-6">
        <div className="flex justify-between items-start mb-2">
          <h3 className="card-title font-display text-xl text-base-content group-hover:text-primary transition-colors">
            {room.name}
          </h3>
          <div className="text-right">
            <span className="font-display text-xl font-bold text-primary">${room.pricePerNight}</span>
            <span className="text-xs text-base-content/60 block">/ night</span>
          </div>
        </div>

        <p className="text-sm text-base-content/70 line-clamp-2 mb-4 leading-relaxed">
          {room.description}
        </p>

        <div className="flex items-center gap-4 text-xs text-base-content/80 mb-6 py-2 border-y border-base-200">
          <span>👥 Up to {room.capacity} Guests</span>
          <span>🛏️ {room.beds} Bed{room.beds > 1 ? "s" : ""}</span>
          <span>Room #{room.roomNumber}</span>
        </div>

        <div className="card-actions justify-end">
          <Link href={`/rooms/${room.id}`} className="btn btn-outline btn-primary btn-sm w-full font-medium">
            VIEW DETAILS & AVAILABILITY
          </Link>
        </div>
      </div>
    </div>
  );
}
