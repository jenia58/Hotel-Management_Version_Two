"use client";

import { fetchBrowserApi } from "@/lib/api/api-browser";
import { fetchPublicApi } from "@/lib/api/api-public";
import { PaginatedApiSuccess } from "@/types/api";
import { PublicRoom } from "@/types/room";
import { useEffect, useState } from "react";
import { Plus, X } from "@phosphor-icons/react";

export default function AdminRoomsPage() {
  const [rooms, setRooms] = useState<PublicRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [roomNumber, setRoomNumber] = useState("");
  const [name, setName] = useState("");
  const [type, setType] = useState("Deluxe");
  const [description, setDescription] = useState("");
  const [pricePerNight, setPricePerNight] = useState("");
  const [capacity, setCapacity] = useState(2);
  const [beds, setBeds] = useState(1);
  const [amenities, setAmenities] = useState("WiFi, AC, TV");
  const [submitting, setSubmitting] = useState(false);

  const loadRooms = () => {
    fetchPublicApi<PaginatedApiSuccess<PublicRoom>>("/rooms?limit=50")
      .then((res) => setRooms(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await fetchBrowserApi("/admin/rooms", {
        method: "POST",
        body: JSON.stringify({
          roomNumber,
          name,
          type,
          description,
          pricePerNight,
          currency: "USD",
          capacity: Number(capacity),
          beds: Number(beds),
          amenities: amenities.split(",").map((a) => a.trim()).filter(Boolean),
        }),
      });

      setShowModal(false);
      loadRooms();
    } catch (err: unknown) {
      setError((err as Error).message || "Failed to create room.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <span className="text-primary font-semibold text-xs tracking-widest uppercase">Inventory Management</span>
          <h1 className="font-serif text-3xl font-bold text-white">Room Catalog & Availability</h1>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-elegant bg-primary text-neutral px-6 py-2.5 rounded-sm font-semibold text-xs tracking-widest uppercase shadow-md flex items-center justify-center gap-2"
        >
          <Plus size={16} />
          <span>Add New Room</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <span className="loading loading-spinner loading-lg text-primary"></span>
        </div>
      ) : (
        <div className="glass-panel rounded-xl overflow-hidden border border-white/10 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 border-b border-white/10 uppercase tracking-wider text-warm-gray font-semibold">
                <tr>
                  <th className="px-6 py-4">Room #</th>
                  <th className="px-6 py-4">Suite Name</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Rate / Night</th>
                  <th className="px-6 py-4">Capacity</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-white/90">
                {rooms.map((r) => (
                  <tr key={r.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-bold text-white">#{r.roomNumber}</td>
                    <td className="px-6 py-4 font-medium">{r.name}</td>
                    <td className="px-6 py-4">
                      <span className="bg-white/10 text-white/80 px-2.5 py-1 rounded text-[10px] font-semibold uppercase tracking-wider">
                        {r.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-serif font-bold text-primary">${r.pricePerNight} USD</td>
                    <td className="px-6 py-4 text-warm-gray">{r.capacity} Guests ({r.beds} bed)</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase ${
                          r.status === "AVAILABLE"
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-neutral border border-white/10 rounded-2xl max-w-xl w-full p-8 shadow-2xl space-y-6 relative text-white">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-6 right-6 text-white/60 hover:text-white"
            >
              <X size={20} />
            </button>

            <div className="space-y-1">
              <span className="text-primary font-semibold text-xs tracking-widest uppercase">Inventory</span>
              <h3 className="font-serif text-2xl font-bold">Add New Suite</h3>
            </div>

            {error && (
              <div className="p-3 bg-red-500/20 border border-red-500/30 text-red-300 text-xs rounded">
                {error}
              </div>
            )}

            <form onSubmit={handleCreateRoom} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="uppercase tracking-wider font-semibold text-white/80">Room Number</label>
                  <input
                    type="text"
                    required
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    className="input-elegant w-full py-2 text-white"
                    placeholder="101"
                  />
                </div>
                <div className="space-y-1">
                  <label className="uppercase tracking-wider font-semibold text-white/80">Room Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-elegant w-full py-2 text-white"
                    placeholder="Deluxe King Suite"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="uppercase tracking-wider font-semibold text-white/80">Room Type</label>
                  <input
                    type="text"
                    required
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="input-elegant w-full py-2 text-white"
                    placeholder="Suite"
                  />
                </div>
                <div className="space-y-1">
                  <label className="uppercase tracking-wider font-semibold text-white/80">Price Per Night (USD)</label>
                  <input
                    type="text"
                    required
                    value={pricePerNight}
                    onChange={(e) => setPricePerNight(e.target.value)}
                    className="input-elegant w-full py-2 text-white"
                    placeholder="150.00"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="uppercase tracking-wider font-semibold text-white/80">Description</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input-elegant w-full py-2 text-white resize-none"
                  placeholder="Suite overview..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="uppercase tracking-wider font-semibold text-white/80">Capacity (Guests)</label>
                  <input
                    type="number"
                    required
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    className="input-elegant w-full py-2 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="uppercase tracking-wider font-semibold text-white/80">Beds</label>
                  <input
                    type="number"
                    required
                    value={beds}
                    onChange={(e) => setBeds(Number(e.target.value))}
                    className="input-elegant w-full py-2 text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="uppercase tracking-wider font-semibold text-white/80">Amenities (comma separated)</label>
                <input
                  type="text"
                  value={amenities}
                  onChange={(e) => setAmenities(e.target.value)}
                  className="input-elegant w-full py-2 text-white"
                  placeholder="WiFi, AC, Ocean View"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded text-white/60 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-shimmer bg-primary text-neutral font-semibold px-6 py-2 rounded uppercase tracking-wider"
                >
                  {submitting ? "Saving..." : "Save Suite"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
