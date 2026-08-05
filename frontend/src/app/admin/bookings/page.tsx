"use client";

import { fetchBrowserApi } from "@/lib/api/api-browser";
import { PaginatedApiSuccess } from "@/types/api";
import { AdminBookingListItem, AdminApproveBookingResponse, AdminRejectBookingResponse } from "@/types/admin-booking";
import { useEffect, useState } from "react";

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
    <div className="space-y-8">
      <div className="border-b border-base-300 pb-4">
        <h1 className="font-display text-3xl font-bold">Booking Approvals</h1>
        <p className="text-sm text-base-content/70">Review customer booking requests, verify deposit payment, and approve/reject</p>
      </div>

      {message && (
        <div className={`alert ${message.type === "success" ? "alert-success" : "alert-error"} text-xs`}>
          <span>{message.text}</span>
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center">
          <span className="loading loading-spinner loading-lg text-primary"></span>
        </div>
      ) : (
        <div className="overflow-x-auto bg-base-100 rounded-2xl shadow-md border border-base-300">
          <table className="table w-full text-xs">
            <thead>
              <tr className="bg-base-200">
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Room</th>
                <th>Dates</th>
                <th>Deposit / Total</th>
                <th>Status</th>
                <th>Payment Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="font-mono text-xs">{b.id.slice(0, 8)}...</td>
                  <td>
                    <div className="font-bold">{b.userName}</div>
                    <div className="text-base-content/60 text-[10px]">{b.userEmail}</div>
                  </td>
                  <td>{b.roomName} (#{b.roomNumber})</td>
                  <td>{b.checkIn} to {b.checkOut} ({b.numberOfNights}n)</td>
                  <td className="font-semibold text-primary">${b.depositAmount} / ${b.totalAmount}</td>
                  <td>
                    <span className={`badge badge-sm ${b.bookingStatus === "CONFIRMED" ? "badge-success" : b.bookingStatus === "PENDING" ? "badge-warning" : "badge-error"}`}>
                      {b.bookingStatus}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-sm ${b.paymentStatus === "PAID" ? "badge-success" : "badge-ghost"}`}>
                      {b.paymentStatus}
                    </span>
                  </td>
                  <td>
                    {b.bookingStatus === "PENDING" ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApprove(b.id)}
                          disabled={actionLoading === b.id}
                          className="btn btn-success btn-xs"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(b.id)}
                          disabled={actionLoading === b.id}
                          className="btn btn-error btn-xs"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-base-content/40 text-[10px]">No action</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
