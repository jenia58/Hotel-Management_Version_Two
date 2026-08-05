import { fetchPublicApi } from "@/lib/api/api-public";
import { PaginatedApiSuccess } from "@/types/api";
import { PublicRoom } from "@/types/room";
import { RoomCard } from "@/components/rooms/RoomCard";
import { AvailabilitySearchBar } from "@/components/rooms/AvailabilitySearchBar";

export default async function RoomsPage({
  searchParams,
}: {
  searchParams: Promise<{ checkIn?: string; checkOut?: string; guests?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const queryParams = new URLSearchParams();
  if (params.sort) queryParams.append("sort", params.sort);
  queryParams.append("limit", "20");

  let rooms: PublicRoom[] = [];
  try {
    const res = await fetchPublicApi<PaginatedApiSuccess<PublicRoom>>(`/rooms?${queryParams.toString()}`);
    rooms = res.data;
  } catch {
    rooms = [];
  }

  return (
    <div className="space-y-12 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      <div className="text-center space-y-3">
        <span className="text-primary font-semibold text-xs tracking-widest uppercase">Catalogue</span>
        <h1 className="font-display text-4xl font-bold">Rooms & Luxury Suites</h1>
        <p className="text-base-content/70 max-w-xl mx-auto text-sm">
          Select your dates to explore live availability and reserve your ideal heritage suite.
        </p>
      </div>

      <AvailabilitySearchBar
        initialCheckIn={params.checkIn}
        initialCheckOut={params.checkOut}
        initialGuests={params.guests ? Number(params.guests) : undefined}
      />

      {rooms.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6">
          {rooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-base-200 rounded-2xl border border-base-300">
          <p className="text-base-content/70">No rooms found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}
