import Link from "next/link";

export default function AdminUsersPage() {
  return (
    <div className="py-12 space-y-6 max-w-xl">
      <h1 className="font-display text-3xl font-bold">Admin User Management</h1>
      <div className="alert alert-info text-xs">
        <span>Admin user management and status modification endpoints are not available in the current release.</span>
      </div>
      <div>
        <Link href="/admin/bookings" className="btn btn-primary font-semibold">
          Return to Booking Approvals
        </Link>
      </div>
    </div>
  );
}
