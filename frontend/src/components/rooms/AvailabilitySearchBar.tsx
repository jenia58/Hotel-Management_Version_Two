"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AvailabilitySearchBar({ initialCheckIn, initialCheckOut, initialGuests }: { initialCheckIn?: string; initialCheckOut?: string; initialGuests?: number }) {
  const router = useRouter();
  const [checkIn, setCheckIn] = useState(initialCheckIn || "");
  const [checkOut, setCheckOut] = useState(initialCheckOut || "");
  const [guests, setGuests] = useState(initialGuests || 2);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (checkIn) params.append("checkIn", checkIn);
    if (checkOut) params.append("checkOut", checkOut);
    if (guests) params.append("guests", String(guests));

    router.push(`/rooms?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSearch} className="glass-panel p-6 rounded-2xl shadow-2xl border border-white/10 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-white/90 mb-2 block">
          Check-In Date
        </label>
        <input
          type="date"
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
          className="input w-full bg-neutral/95 text-white border border-white/20 focus:border-primary focus:outline-none rounded-md px-3.5 py-2 text-sm font-medium shadow-inner"
        />
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-white/90 mb-2 block">
          Check-Out Date
        </label>
        <input
          type="date"
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          className="input w-full bg-neutral/95 text-white border border-white/20 focus:border-primary focus:outline-none rounded-md px-3.5 py-2 text-sm font-medium shadow-inner"
        />
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-white/90 mb-2 block">
          Guests
        </label>
        <select
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
          className="select w-full bg-neutral/95 text-white border border-white/20 focus:border-primary focus:outline-none rounded-md px-3.5 py-2 text-sm font-medium shadow-inner"
        >
          <option value={1} className="bg-neutral text-white">1 Guest</option>
          <option value={2} className="bg-neutral text-white">2 Guests</option>
          <option value={3} className="bg-neutral text-white">3 Guests</option>
          <option value={4} className="bg-neutral text-white">4 Guests</option>
          <option value={5} className="bg-neutral text-white">5+ Guests</option>
        </select>
      </div>

      <div>
        <button
          type="submit"
          className="btn-shimmer w-full bg-primary text-neutral hover:bg-primary/90 transition-colors py-3 rounded-md font-semibold text-xs tracking-widest uppercase text-center block shadow-lg"
        >
          SEARCH AVAILABLE ROOMS
        </button>
      </div>
    </form>
  );
}
