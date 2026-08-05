import Image from "next/image";

export default function GalleryPage() {
  const images = [
    { src: "/images/bilderboken-rlwE8f8anOc-unsplash.jpg", title: "Main Facade & Entrance" },
    { src: "/images/2.jpg", title: "Grand Lobby Lounge" },
    { src: "/images/3.jpg", title: "Royal Suite Living Room" },
    { src: "/images/4.jpg", title: "Heritage Dining Room" },
  ];

  return (
    <div className="space-y-16 pb-20">
      <section className="bg-neutral text-neutral-content py-16 text-center">
        <div className="max-w-3xl mx-auto px-4 space-y-3">
          <span className="text-primary font-semibold text-xs tracking-widest uppercase">Visual Journey</span>
          <h1 className="font-display text-4xl font-bold">Lumière Grand Gallery</h1>
          <p className="text-neutral-content/80 text-sm max-w-lg mx-auto">
            Immerse yourself in photos of our grand suites, heritage lounge, and luxury dining spaces.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
          {images.map((img, i) => (
            <div key={i} className="group relative h-80 rounded-2xl overflow-hidden shadow-lg border border-base-300">
              <Image src={img.src} alt={img.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-linear-to-t from-neutral/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                <span className="text-white font-display text-lg font-semibold">{img.title}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
