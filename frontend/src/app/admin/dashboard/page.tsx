"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchBrowserApi } from "@/lib/api/api-browser";
import { CalendarCheck, TrendUp, Bed, Users, ArrowRight } from "@phosphor-icons/react";

interface RecentBooking {
  id: string;
  totalAmount: number;
  depositAmount: number;
  currency: string;
  bookingStatus: string;
  paymentStatus: string;
  createdAt: string;
  user: {
    name: string;
    email: string;
  };
  room: {
    name: string;
    roomNumber: string;
  };
}

interface DashboardStatsData {
  totalBookings: number;
  totalRevenue: number;
  roomsOccupied: number;
  registeredGuests: number;
  recentBookings: RecentBooking[];
}

export default function AdminDashboardPage() {
  const [statsData, setStatsData] = useState<DashboardStatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBrowserApi<{ success: true; data: DashboardStatsData }>("/admin/dashboard/stats")
      .then((res) => {
        setStatsData(res.data);
      })
      .catch(() => {
        setStatsData(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    {
      label: "Total Bookings",
      value: loading ? "..." : String(statsData?.totalBookings ?? 0),
      icon: CalendarCheck,
      delay: "stagger-1",
    },
    {
      label: "Revenue",
      value: loading ? "..." : `$${(statsData?.totalRevenue ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
      icon: TrendUp,
      delay: "stagger-2",
    },
    {
      label: "Rooms Occupied",
      value: loading ? "..." : String(statsData?.roomsOccupied ?? 0),
      icon: Bed,
      delay: "stagger-3",
    },
    {
      label: "Registered Guests",
      value: loading ? "..." : String(statsData?.registeredGuests ?? 0),
      icon: Users,
      delay: "stagger-4",
    },
  ];

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Overview Stat Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className={`stat-card glass-panel rounded-xl p-6 animate-fade-up ${stat.delay}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                  <Icon size={24} className="text-primary" />
                </div>
              </div>
              <p className="text-3xl font-serif font-bold text-white mb-1">{stat.value}</p>
              <p className="text-xs text-warm-gray tracking-wider uppercase font-medium">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Operational Actions & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions Panel */}
        <div className="glass-panel p-8 rounded-2xl space-y-6 border border-white/10 flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-primary font-semibold text-xs tracking-widest uppercase">Quick Actions</span>
            <h2 className="font-serif text-2xl font-bold text-white">Operations Portal</h2>
            <p className="text-warm-gray text-xs leading-relaxed">
              Access live booking reservations, room availability status, and outbox logs.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <Link
              href="/admin/bookings"
              className="btn-elegant w-full bg-primary text-neutral font-semibold text-xs tracking-widest uppercase px-6 py-3 rounded-sm shadow-md flex items-center justify-between"
            >
              <span>Manage Bookings</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/admin/rooms"
              className="w-full px-6 py-3 rounded-sm font-semibold text-xs tracking-widest uppercase border border-white/20 text-white hover:border-primary hover:text-primary transition-colors flex items-center justify-between"
            >
              <span>Manage Rooms</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/admin/users"
              className="w-full px-6 py-3 rounded-sm font-semibold text-xs tracking-widest uppercase border border-white/20 text-white hover:border-primary hover:text-primary transition-colors flex items-center justify-between"
            >
              <span>User Directory</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* Recent Bookings Activity List */}
        <div className="lg:col-span-2 glass-panel p-8 rounded-2xl space-y-6 border border-white/10">
          <div className="flex justify-between items-center border-b border-white/10 pb-4">
            <div>
              <span className="text-primary font-semibold text-xs tracking-widest uppercase">Live Feed</span>
              <h2 className="font-serif text-xl font-bold text-white">Recent Activity</h2>
            </div>
            <Link href="/admin/bookings" className="text-xs text-primary hover:underline font-semibold tracking-wider uppercase">
              View All →
            </Link>
          </div>

          {loading ? (
            <div className="py-12 text-center text-warm-gray text-xs">Loading activity feed...</div>
          ) : statsData?.recentBookings && statsData.recentBookings.length > 0 ? (
            <div className="space-y-3">
              {statsData.recentBookings.map((b) => (
                <div key={b.id} className="p-4 rounded-lg bg-white/5 border border-white/5 flex flex-col sm:flex-row justify-between sm:items-center gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-white">{b.user.name} ({b.user.email})</p>
                    <p className="text-warm-gray text-[11px] mt-0.5">{b.room.name} · Room #{b.room.roomNumber}</p>
                  </div>
                  <div className="sm:text-right">
                    <span className="font-serif font-bold text-primary text-sm">${b.totalAmount} {b.currency}</span>
                    <div className="flex gap-1.5 justify-start sm:justify-end mt-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-semibold ${
                        b.bookingStatus === "CONFIRMED" || b.bookingStatus === "APPROVED"
                          ? "bg-green-500/20 text-green-300"
                          : b.bookingStatus === "PENDING"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-red-500/20 text-red-300"
                      }`}>
                        {b.bookingStatus}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-warm-gray text-xs">No recent booking activity recorded yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
