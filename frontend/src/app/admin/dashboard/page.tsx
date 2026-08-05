import Link from "next/link";

export default function AdminDashboardPage() {
  return (
    <div className="py-12 space-y-6 max-w-xl">
      <h1 className="font-display text-3xl font-bold">Admin Metrics & Analytics</h1>
      <div className="alert alert-info text-xs">
        <span>Admin revenue, occupancy analytics, and metrics reporting are not available in the current release. Use Room Management and Booking Approvals for operational tasks.</span>
      </div>
      <div className="flex gap-4">
        <Link href="/admin/bookings" className="btn btn-primary font-semibold">
          Go to Booking Approvals
        </Link>
        <Link href="/admin/rooms" className="btn btn-outline">
          Go to Rooms
        </Link>
      </div>
    </div>
  );
}
