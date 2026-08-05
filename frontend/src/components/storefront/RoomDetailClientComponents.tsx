"use client";

import { Bed, Users, Sparkle, ShieldCheck, Check } from "@phosphor-icons/react";

export function RoomDetailAmenities({ amenities }: { amenities: string[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {amenities.map((item, i) => (
        <div key={i} className="flex items-center gap-2.5 text-xs font-medium text-neutral/80 bg-base-100 px-3.5 py-2.5 rounded-lg border border-neutral/10">
          <Sparkle size={14} className="text-primary shrink-0" />
          <span>{item}</span>
        </div>
      ))}
    </div>
  );
}

export function RoomDetailPoliciesNotice() {
  return (
    <div className="flex items-center gap-2 text-neutral font-serif font-bold text-base">
      <ShieldCheck size={20} className="text-primary" />
      <span>Reservation Policies</span>
    </div>
  );
}

export function RoomDetailCapacityBadge({ capacity }: { capacity: number }) {
  return (
    <span className="text-white/70 flex items-center gap-2">
      <Users size={16} className="text-primary" />
      Max Guests: <strong className="text-white">{capacity} Persons</strong>
    </span>
  );
}

export function RoomDetailBedBadge({ beds }: { beds: number }) {
  return (
    <span className="text-white/70 flex items-center gap-2">
      <Bed size={16} className="text-primary" />
      Bedding: <strong className="text-white">{beds} Bed{beds > 1 ? "s" : ""}</strong>
    </span>
  );
}

export function RoomDetailCheckIcon() {
  return <Check size={14} className="text-primary shrink-0" />;
}
