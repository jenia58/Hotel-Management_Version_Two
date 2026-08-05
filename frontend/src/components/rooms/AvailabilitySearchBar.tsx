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
    <form onSubmit={handleSearch} className="glass-panel p-6 rounded-2xl shadow-xl border border-base-300 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
      <div>
        <label className="label text-xs font-semibold uppercase tracking-wider text-base-content/70">Check-In Date</label>
        <input
          type="date"
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
          className="input input-bordered w-full bg-base-100 focus:input-primary"
        />
      </div>

      <div>
        <label className="label text-xs font-semibold uppercase tracking-wider text-base-content/70">Check-Out Date</label>
        <input
          type="date"
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          className="input input-bordered w-full bg-base-100 focus:input-primary"
        />
      </div>

      <div>
        <label className="label text-xs font-semibold uppercase tracking-wider text-base-content/70">Guests</label>
        <select
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
          className="select select-bordered w-full bg-base-100 focus:select-primary"
        >
          <option value={1}>1 Guest</option>
          <option value={2}>2 Guests</option>
          <option value={3}>3 Guests</option>
          <option value={4}>4 Guests</option>
          <option value={5}>5+ Guests</option>
        </select>
      </div>

      <div>
        <button type="submit" className="btn btn-primary w-full font-semibold shadow-md">
          SEARCH AVAILABLE ROOMS
        </button>
      </div>
    </form>
  );
}
