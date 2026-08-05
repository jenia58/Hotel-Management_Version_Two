import Image from "next/image";
import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="space-y-20 pb-20">
      {/* Banner */}
      <section className="bg-neutral text-neutral-content py-20 text-center relative overflow-hidden">
        <div className="relative z-10 max-w-3xl mx-auto px-4 space-y-4">
          <span className="text-primary font-semibold text-xs tracking-widest uppercase">Since 1924</span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold">About Lumière Grand</h1>
          <p className="text-neutral-content/80 text-base max-w-xl mx-auto font-light leading-relaxed">
            Unveiling a legacy of timeless elegance, craftsmanship, and regal hospitality.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="font-display text-3xl font-bold">Architectural Splendor</h2>
            <p className="text-base-content/80 leading-relaxed text-sm sm:text-base">
              Designed by renowned European artisans in the early 20th century, Lumière Grand combines Neo-Classical grand arches with marble columns and intricate gold detailing. Every corner reflects historic artistry restored to modern perfection.
            </p>
          </div>
          <div className="relative h-80 rounded-2xl overflow-hidden shadow-lg border border-base-300">
            <Image src="/images/3.jpg" alt="Interior Architecture" fill className="object-cover" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="relative h-80 rounded-2xl overflow-hidden shadow-lg border border-base-300 md:order-1 order-2">
            <Image src="/images/4.jpg" alt="Heritage Service" fill className="object-cover" />
          </div>
          <div className="space-y-6 md:order-2 order-1">
            <h2 className="font-display text-3xl font-bold">Bespoke Concierge & Dining</h2>
            <p className="text-base-content/80 leading-relaxed text-sm sm:text-base">
              Our 24-hour white-glove concierge ensures every aspect of your stay is customized. Indulge in Michelin-starred culinary creations crafted from local seasonal harvests and international delicacies.
            </p>
            <div>
              <Link href="/rooms" className="btn btn-primary font-semibold">
                RESERVE A SUITE
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
