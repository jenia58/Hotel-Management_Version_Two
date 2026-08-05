import Link from "next/link";

export default function CustomerDashboardPage() {
  return (
    <div className="py-12 text-center space-y-6 max-w-xl mx-auto">
      <div className="text-5xl">🏨</div>
      <h1 className="font-display text-3xl font-bold">Customer Portal & History</h1>
      <div className="alert alert-info text-xs text-left">
        <span>Customer booking history and active reservation management are not available in the current release. Completed reservations can be tracked via email notifications.</span>
      </div>
      <div>
        <Link href="/rooms" className="btn btn-primary font-semibold">
          Explore Rooms & Reserve
        </Link>
      </div>
    </div>
  );
}
