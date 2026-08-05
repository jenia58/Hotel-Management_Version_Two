import { fetchPublicApi } from "@/lib/api/api-public";
import { PaginatedApiSuccess } from "@/types/api";
import { PublicRoom } from "@/types/room";
import { RoomCard } from "@/components/rooms/RoomCard";
import { AvailabilitySearchBar } from "@/components/rooms/AvailabilitySearchBar";
import { RevealWrapper } from "@/components/storefront/RevealWrapper";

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

  // Filter client-side by guest capacity if selected
  const selectedGuests = params.guests ? Number(params.guests) : undefined;
  const filteredRooms = selectedGuests
    ? rooms.filter((r) => r.capacity >= selectedGuests)
    : rooms;

  return (
    <div className="space-y-12 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      {/* Header */}
      <div className="text-center space-y-4 pt-8">
        <div className="flex items-center justify-center gap-3">
          <div className="line-deco" />
          <span className="text-primary font-semibold text-xs tracking-widest uppercase">
            Suite Collection
          </span>
          <div className="line-deco" />
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-neutral">Rooms & Luxury Suites</h1>
        <p className="text-warm-gray max-w-xl mx-auto text-sm leading-relaxed">
          Select your dates to explore live availability and reserve your ideal heritage suite.
        </p>
      </div>

      {/* Visually disabled category filter tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
        {["All Suites", "King Suites", "Queen Suites", "Junior Suites", "Executive Suites"].map((tab, idx) => (
          <span
            key={tab}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase cursor-not-allowed transition-opacity ${
              idx === 0
                ? "bg-neutral text-primary border border-primary/30"
                : "bg-neutral/5 text-warm-gray opacity-60"
            }`}
            title="Aggregate category filtering coming in a future release"
          >
            {tab} {idx !== 0 && "(Coming Soon)"}
          </span>
        ))}
      </div>

      {/* Search Bar */}
      <div className="pt-2">
        <AvailabilitySearchBar
          initialCheckIn={params.checkIn}
          initialCheckOut={params.checkOut}
          initialGuests={selectedGuests}
        />
      </div>

      {/* Rooms Grid */}
      {filteredRooms.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 pt-6">
          {filteredRooms.map((room) => (
            <RevealWrapper key={room.id} className="fade-in">
              <RoomCard room={room} />
            </RevealWrapper>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-neutral/5 rounded-2xl border border-neutral/10">
          <p className="text-warm-gray text-sm">No suites found matching your search parameters.</p>
        </div>
      )}
    </div>
  );
}
