"use client";

import { useState } from "react";
import Image from "next/image";
import { siteImages } from "@/data/site-images";
import { Lightbox } from "@/components/storefront/Lightbox";
import { Marquee } from "@/components/storefront/Marquee";
import { RevealWrapper } from "@/components/storefront/RevealWrapper";
import { Sparkle, MagnifyingGlassPlus } from "@phosphor-icons/react";

const allGalleryImages = [
  // Suites
  { src: siteImages.gallery.suites.kingSuite, alt: "King Suite Bedroom", category: "suites" },
  { src: siteImages.gallery.suites.grandSuite, alt: "Grand Suite Panorama", category: "suites" },
  { src: siteImages.gallery.suites.penthouse, alt: "Penthouse Suite Lounge", category: "suites" },
  { src: siteImages.gallery.suites.deluxe, alt: "Deluxe Suite Bedroom", category: "suites" },
  { src: siteImages.gallery.suites.gardenRoom, alt: "Garden Room Terrace", category: "suites" },
  { src: siteImages.gallery.suites.bathroom, alt: "Marble Bathroom Detail", category: "suites" },

  // Dining
  { src: siteImages.gallery.dining.fineTable, alt: "Fine Dining Restaurant Table", category: "dining" },
  { src: siteImages.gallery.dining.barEvening, alt: "Evening Lounge & Bar", category: "dining" },
  { src: siteImages.gallery.dining.breakfastTerrace, alt: "Breakfast Terrace View", category: "dining" },
  { src: siteImages.gallery.dining.wineCellar, alt: "Private Wine Cellar", category: "dining" },

  // Wellness
  { src: siteImages.gallery.wellness.massage, alt: "Serenity Massage Treatment", category: "wellness" },
  { src: siteImages.gallery.wellness.cedarSauna, alt: "Cedar Wood Sauna", category: "wellness" },
  { src: siteImages.gallery.wellness.massageTreatment, alt: "Wellness Therapy Suite", category: "wellness" },
  { src: siteImages.gallery.wellness.himalayanSauna, alt: "Himalayan Salt Sauna", category: "wellness" },
  { src: siteImages.gallery.wellness.hydrotherapy, alt: "Hydrotherapy Pool", category: "wellness" },
  { src: siteImages.gallery.wellness.thermal, alt: "Thermal Sanctuary Pool", category: "wellness" },

  // Events
  { src: siteImages.gallery.events.midnight, alt: "Midnight Illumination Gala", category: "events" },
  { src: siteImages.gallery.events.milestone, alt: "Milestone Grandeur Celebration", category: "events" },
  { src: siteImages.gallery.events.soiree, alt: "Soirée Lounge Gathering", category: "events" },
  { src: siteImages.gallery.events.banquet, alt: "Grand Banquet Hall", category: "events" },
  { src: siteImages.gallery.events.toast, alt: "Golden Toast Reception", category: "events" },
  { src: siteImages.gallery.events.twilight, alt: "Twilight Garden Reception", category: "events" },
  { src: siteImages.gallery.events.ballroom, alt: "Ballroom Event Setup", category: "events" },
];

const categories = [
  { id: "all", label: "All Works" },
  { id: "suites", label: "Suites & Rooms" },
  { id: "dining", label: "Gastronomy" },
  { id: "wellness", label: "Wellness & Spa" },
  { id: "events", label: "Events & Galas" },
];

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredImages = activeCategory === "all"
    ? allGalleryImages
    : allGalleryImages.filter((img) => img.category === activeCategory);

  return (
    <div className="space-y-16 pb-16 overflow-x-hidden">
      {/* Hero Section */}
      <section className="bg-neutral text-white pt-24 pb-16 text-center border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 space-y-4">
          <div className="flex items-center justify-center gap-3">
            <div className="line-deco" />
            <span className="text-primary font-semibold text-xs tracking-widest uppercase">
              Visual Collection
            </span>
            <div className="line-deco" />
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl font-bold tracking-tight">
            The Gallery Collection
          </h1>

          <p className="text-white/70 text-sm max-w-xl mx-auto leading-relaxed">
            Explore the architectural splendor, serene wellness retreats, and culinary artistry of Lumière Grand.
          </p>
        </div>
      </section>

      {/* Category Filter Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-3 border-b border-neutral/10 pb-6">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                aria-selected={isActive}
                role="tab"
                className={`px-5 py-2 rounded-full text-xs font-semibold tracking-wider uppercase transition-all ${
                  isActive
                    ? "bg-primary text-neutral shadow-md"
                    : "bg-neutral/5 text-neutral hover:bg-neutral/10"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredImages.map((image, idx) => (
            <RevealWrapper
              key={`${image.src}-${idx}`}
              className="fade-in group relative h-80 rounded-xl overflow-hidden shadow-md cursor-pointer border border-neutral/10 img-zoom"
            >
              <div onClick={() => setLightboxIndex(idx)} className="w-full h-full relative">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                  <div className="flex items-center justify-between text-white">
                    <span className="text-xs uppercase tracking-widest font-semibold text-primary">
                      {image.category}
                    </span>
                    <MagnifyingGlassPlus size={22} className="text-primary" />
                  </div>
                  <h3 className="font-serif text-lg font-bold text-white mt-1">
                    {image.alt}
                  </h3>
                </div>
              </div>
            </RevealWrapper>
          ))}
        </div>
      </section>

      {/* Infinite Marquee Section */}
      <section className="bg-neutral text-white py-12 border-y border-white/10">
        <Marquee>
          <div className="flex items-center gap-4 text-xs tracking-widest uppercase font-semibold text-white/80">
            <Sparkle size={16} className="text-primary" />
            <span>LUMIÈRE GRAND HERITAGE</span>
          </div>
          <div className="flex items-center gap-4 text-xs tracking-widest uppercase font-semibold text-white/80">
            <Sparkle size={16} className="text-primary" />
            <span>SANCTUARY OF ELEGANCE</span>
          </div>
          <div className="flex items-center gap-4 text-xs tracking-widest uppercase font-semibold text-white/80">
            <Sparkle size={16} className="text-primary" />
            <span>BESPOKE HOSPITALITY</span>
          </div>
          <div className="flex items-center gap-4 text-xs tracking-widest uppercase font-semibold text-white/80">
            <Sparkle size={16} className="text-primary" />
            <span>TIMELESS LUXURY STAYS</span>
          </div>
        </Marquee>
      </section>

      {/* Lightbox Modal */}
      <Lightbox
        images={filteredImages}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(index) => setLightboxIndex(index)}
      />
    </div>
  );
}
