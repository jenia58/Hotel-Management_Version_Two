import Link from "next/link";

export default function MyBookingsPage() {
  return (
    <div className="py-12 text-center space-y-6 max-w-xl mx-auto">
      <div className="text-5xl">📋</div>
      <h1 className="font-display text-3xl font-bold">My Bookings & Reservations</h1>
      <div className="alert alert-info text-xs text-left">
        <span>Customer booking history and active reservation management endpoints are deferred in the current release. Completed reservation updates are communicated via transactional email logs.</span>
      </div>
      <div>
        <Link href="/rooms" className="btn btn-primary font-semibold">
          Explore Rooms & Reserve
        </Link>
      </div>
    </div>
  );
}
