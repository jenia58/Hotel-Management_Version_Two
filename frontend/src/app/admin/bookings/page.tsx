"use client";

import { fetchBrowserApi } from "@/lib/api/api-browser";
import { PaginatedApiSuccess } from "@/types/api";
import { AdminBookingListItem, AdminApproveBookingResponse, AdminRejectBookingResponse } from "@/types/admin-booking";
import { useEffect, useState } from "react";
import { Check, X } from "@phosphor-icons/react";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<AdminBookingListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadBookings = () => {
    fetchBrowserApi<PaginatedApiSuccess<AdminBookingListItem>>("/admin/bookings?limit=50")
      .then((res) => setBookings(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleApprove = async (id: string) => {
    setActionLoading(id);
    setMessage(null);
    try {
      await fetchBrowserApi<AdminApproveBookingResponse>(`/admin/bookings/${id}/approve`, { method: "POST" });
      setMessage({ type: "success", text: `Booking #${id} approved successfully.` });
      loadBookings();
    } catch (err: unknown) {
      setMessage({ type: "error", text: (err as Error).message || "Failed to approve booking." });
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: string) => {
    setActionLoading(id);
    setMessage(null);
    try {
      const res = await fetchBrowserApi<AdminRejectBookingResponse>(`/admin/bookings/${id}/reject`, {
        method: "POST",
        body: JSON.stringify({ reason: "Rejected by admin concierge." }),
      });
      setMessage({ type: "success", text: `Booking #${id} rejected. Refund state: ${res.refundState}` });
      loadBookings();
    } catch (err: unknown) {
      setMessage({ type: "error", text: (err as Error).message || "Failed to reject booking." });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="border-b border-white/10 pb-6">
        <span className="text-primary font-semibold text-xs tracking-widest uppercase">Concierge Operations</span>
        <h1 className="font-serif text-3xl font-bold text-white">Booking Requests & Approvals</h1>
        <p className="text-xs text-warm-gray mt-1">Review customer reservations, verify deposit payment status, and approve or reject.</p>
      </div>

      {message && (
        <div
          className={`p-3.5 rounded-lg text-xs font-medium border ${
            message.type === "success"
              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
              : "bg-red-500/20 text-red-300 border-red-500/30"
          }`}
        >
          {message.text}
        </div>
      )}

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
                  <th className="px-6 py-4">Booking ID</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Suite</th>
                  <th className="px-6 py-4">Dates</th>
                  <th className="px-6 py-4">Deposit / Total</th>
                  <th className="px-6 py-4">Booking Status</th>
                  <th className="px-6 py-4">Payment</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-white/90">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-mono text-[11px] text-primary">{b.id.slice(0, 8)}...</td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-white">{b.userName}</div>
                      <div className="text-warm-gray text-[10px]">{b.userEmail}</div>
                    </td>
                    <td className="px-6 py-4 font-medium">{b.roomName} (#{b.roomNumber})</td>
                    <td className="px-6 py-4 text-warm-gray">
                      {b.checkIn} to {b.checkOut} ({b.numberOfNights}n)
                    </td>
                    <td className="px-6 py-4 font-serif font-bold text-primary">
                      ${b.depositAmount} / ${b.totalAmount}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase ${
                          b.bookingStatus === "CONFIRMED"
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : b.bookingStatus === "PENDING"
                            ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                            : "bg-red-500/20 text-red-400 border border-red-500/30"
                        }`}
                      >
                        {b.bookingStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                          b.paymentStatus === "PAID"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-white/10 text-white/60"
                        }`}
                      >
                        {b.paymentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {b.bookingStatus === "PENDING" ? (
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleApprove(b.id)}
                            disabled={actionLoading === b.id}
                            className="bg-emerald-500 hover:bg-emerald-600 text-neutral font-semibold px-3 py-1 rounded text-[11px] uppercase tracking-wider flex items-center gap-1 transition-colors"
                          >
                            <Check size={12} weight="bold" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => handleReject(b.id)}
                            disabled={actionLoading === b.id}
                            className="bg-red-500/20 hover:bg-red-500 text-red-300 hover:text-white border border-red-500/30 px-3 py-1 rounded text-[11px] uppercase tracking-wider flex items-center gap-1 transition-colors"
                          >
                            <X size={12} weight="bold" />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-white/40 text-[10px] italic">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
