"use client";

import { fetchBrowserApi } from "@/lib/api/api-browser";
import { fetchPublicApi } from "@/lib/api/api-public";
import { PaginatedApiSuccess } from "@/types/api";
import { PublicRoom } from "@/types/room";
import { useEffect, useState } from "react";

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
    <div className="space-y-8">
      <div className="flex justify-between items-center border-b border-base-300 pb-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Room Management</h1>
          <p className="text-sm text-base-content/70">Create, view, and update hotel rooms</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary font-semibold">
          + Add New Room
        </button>
      </div>

      {loading ? (
        <div className="py-16 text-center">
          <span className="loading loading-spinner loading-lg text-primary"></span>
        </div>
      ) : (
        <div className="overflow-x-auto bg-base-100 rounded-2xl shadow-md border border-base-300">
          <table className="table w-full">
            <thead>
              <tr className="bg-base-200">
                <th>Room #</th>
                <th>Name</th>
                <th>Type</th>
                <th>Price / Night</th>
                <th>Capacity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.id}>
                  <td className="font-bold">#{r.roomNumber}</td>
                  <td>{r.name}</td>
                  <td><span className="badge badge-ghost">{r.type}</span></td>
                  <td className="font-semibold text-primary">${r.pricePerNight} USD</td>
                  <td>{r.capacity} Guests ({r.beds} bed)</td>
                  <td>
                    <span className={`badge ${r.status === "AVAILABLE" ? "badge-success" : "badge-warning"}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal modal-open">
          <div className="modal-box max-w-xl">
            <h3 className="font-display text-xl font-bold mb-4">Add New Room</h3>
            {error && <div className="alert alert-error text-xs mb-4">{error}</div>}

            <form onSubmit={handleCreateRoom} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label text-xs font-semibold">Room Number</label>
                  <input type="text" required value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} className="input input-bordered w-full" placeholder="101" />
                </div>
                <div>
                  <label className="label text-xs font-semibold">Room Name</label>
                  <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="input input-bordered w-full" placeholder="Deluxe King Suite" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label text-xs font-semibold">Room Type</label>
                  <input type="text" required value={type} onChange={(e) => setType(e.target.value)} className="input input-bordered w-full" placeholder="Suite" />
                </div>
                <div>
                  <label className="label text-xs font-semibold">Price Per Night (USD)</label>
                  <input type="text" required value={pricePerNight} onChange={(e) => setPricePerNight(e.target.value)} className="input input-bordered w-full" placeholder="150.00" />
                </div>
              </div>

              <div>
                <label className="label text-xs font-semibold">Description</label>
                <textarea required value={description} onChange={(e) => setDescription(e.target.value)} className="textarea textarea-bordered w-full h-24" placeholder="Room details..."></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label text-xs font-semibold">Capacity (Guests)</label>
                  <input type="number" required value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} className="input input-bordered w-full" />
                </div>
                <div>
                  <label className="label text-xs font-semibold">Beds</label>
                  <input type="number" required value={beds} onChange={(e) => setBeds(Number(e.target.value))} className="input input-bordered w-full" />
                </div>
              </div>

              <div>
                <label className="label text-xs font-semibold">Amenities (comma separated)</label>
                <input type="text" value={amenities} onChange={(e) => setAmenities(e.target.value)} className="input input-bordered w-full" placeholder="WiFi, AC, Ocean View" />
              </div>

              <div className="modal-action">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-ghost">Cancel</button>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? <span className="loading loading-spinner"></span> : "Save Room"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
