"use client";

import Image from "next/image";
import Link from "next/link";
import { PublicRoom } from "@/types/room";
import { siteImages } from "@/data/site-images";
import { Bed, Users, ArrowRight } from "@phosphor-icons/react";

export function RoomCard({ room }: { room: PublicRoom }) {
  const displayImage = room.imageUrl || siteImages.rooms.fallback;

  return (
    <div className="card-lift bg-white rounded-2xl overflow-hidden shadow-lg border border-neutral/10 hover:border-primary/40 transition-all duration-300 group flex flex-col h-full">
      {/* Room Image Container */}
      <div className="relative h-64 w-full img-zoom overflow-hidden">
        <Image
          src={displayImage}
          alt={room.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Type Badge Pill */}
        <div className="absolute top-4 right-4 bg-neutral/85 backdrop-blur-md text-primary text-[11px] font-semibold px-3 py-1 rounded-full uppercase tracking-widest border border-primary/30 shadow-md">
          {room.type}
        </div>
      </div>

      {/* Room Content */}
      <div className="p-6 sm:p-7 flex flex-col grow justify-between space-y-5">
        <div className="space-y-3">
          {/* Header Title & Pricing */}
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-neutral/10 pb-3">
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-neutral group-hover:text-primary transition-colors leading-snug">
              {room.name}
            </h3>
            <div className="text-right shrink-0">
              <span className="font-serif text-2xl font-bold text-primary">${room.pricePerNight}</span>
              <span className="text-[10px] text-warm-gray uppercase tracking-wider block font-medium">/ night ({room.currency})</span>
            </div>
          </div>

          {/* Description */}
          <p className="text-xs text-warm-gray line-clamp-2 leading-relaxed font-normal">
            {room.description}
          </p>
        </div>

        <div className="space-y-4 pt-1">
          {/* Capacity & Bedding Spec Icons */}
          <div className="flex items-center justify-between text-xs text-neutral/80 py-2.5 px-3 bg-neutral/5 rounded-lg border border-neutral/10 font-medium">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-primary shrink-0" />
              <span>Up to {room.capacity} Guests</span>
            </div>
            <div className="flex items-center gap-2">
              <Bed size={16} className="text-primary shrink-0" />
              <span>{room.beds} Bed{room.beds > 1 ? "s" : ""}</span>
            </div>
          </div>

          {/* Action Button */}
          <Link
            href={`/rooms/${room.id}`}
            className="btn-shimmer w-full bg-neutral text-white group-hover:bg-primary group-hover:text-neutral transition-all py-3 rounded-md font-semibold text-xs tracking-widest uppercase text-center flex items-center justify-center gap-2 shadow-md"
          >
            <span>Explore Suite</span>
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
