import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-neutral text-neutral-content pt-16 pb-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
        <div className="space-y-4">
          <span className="font-display text-2xl font-bold tracking-tight text-primary">LUMIÈRE GRAND</span>
          <p className="text-sm text-neutral-content/70 leading-relaxed">
            Experience unparalleled heritage luxury, exquisite dining, and world-class hospitality in the heart of the city.
          </p>
        </div>

        <div>
          <h4 className="font-display font-semibold text-primary mb-4 text-sm tracking-wider uppercase">Navigation</h4>
          <ul className="space-y-2 text-sm text-neutral-content/80">
            <li><Link href="/" className="hover:text-primary transition-colors">Home</Link></li>
            <li><Link href="/rooms" className="hover:text-primary transition-colors">Rooms & Suites</Link></li>
            <li><Link href="/about" className="hover:text-primary transition-colors">About Us</Link></li>
            <li><Link href="/gallery" className="hover:text-primary transition-colors">Gallery</Link></li>
            <li><Link href="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-semibold text-primary mb-4 text-sm tracking-wider uppercase">Contact Info</h4>
          <ul className="space-y-2 text-sm text-neutral-content/80">
            <li>124 Heritage Boulevard</li>
            <li>Grand City, GC 10001</li>
            <li>Phone: +1 (800) 555-0199</li>
            <li>Email: concierge@lumieregrand.com</li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-semibold text-primary mb-4 text-sm tracking-wider uppercase">Newsletter</h4>
          <p className="text-xs text-neutral-content/70 mb-4">Subscribe for exclusive offers and heritage experiences.</p>
          <div className="join w-full opacity-60">
            <input disabled className="input input-sm join-item bg-neutral-content/10 border-neutral-content/20 text-neutral-content placeholder:text-neutral-content/40 cursor-not-allowed w-full" placeholder="Newsletter coming soon" />
            <button disabled className="btn btn-primary btn-sm join-item cursor-not-allowed">Unavailable</button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-neutral-content/10 text-center text-xs text-neutral-content/50 flex flex-col md:flex-row justify-between items-center gap-4">
        <p>© {new Date().getFullYear()} Lumière Grand Hotel. All rights reserved.</p>
        <div className="flex gap-6">
          <Link href="/privacy" className="hover:text-primary">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-primary">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
}
