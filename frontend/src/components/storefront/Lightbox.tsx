"use client";

import { useEffect, useCallback } from "react";
import Image from "next/image";
import { X, CaretLeft, CaretRight } from "@phosphor-icons/react";

interface LightboxProps {
  images: { src: string; alt: string; category?: string }[];
  currentIndex: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export function Lightbox({ images, currentIndex, onClose, onNavigate }: LightboxProps) {
  const isOpen = currentIndex !== null;

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen || currentIndex === null) return;
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        onNavigate((currentIndex - 1 + images.length) % images.length);
      } else if (e.key === "ArrowRight") {
        onNavigate((currentIndex + 1) % images.length);
      }
    },
    [isOpen, currentIndex, images.length, onClose, onNavigate]
  );

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen || currentIndex === null) return null;

  const currentImage = images[currentIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Image gallery lightbox"
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
      onClick={onClose}
    >
      {/* Container - Stop propagation on inner click */}
      <div
        className="relative max-w-5xl w-full h-[80vh] flex flex-col items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close lightbox"
          className="absolute -top-12 right-0 text-white/80 hover:text-primary transition-colors p-2 focus:outline-none"
        >
          <X size={28} />
        </button>

        {/* Previous Button */}
        {images.length > 1 && (
          <button
            onClick={() => onNavigate((currentIndex - 1 + images.length) % images.length)}
            aria-label="Previous image"
            className="absolute left-2 sm:-left-12 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-primary text-white hover:text-neutral p-3 rounded-full transition-all focus:outline-none"
          >
            <CaretLeft size={24} />
          </button>
        )}

        {/* Active Image */}
        <div className="relative w-full h-full rounded-lg overflow-hidden border border-white/10 shadow-2xl">
          <Image
            src={currentImage.src}
            alt={currentImage.alt}
            fill
            className="object-contain"
            priority
          />
        </div>

        {/* Caption & Counter */}
        <div className="mt-4 text-center text-white/80 space-y-1">
          <p className="text-sm font-medium">{currentImage.alt}</p>
          <p className="text-xs text-primary/80 uppercase tracking-widest">
            {currentIndex + 1} / {images.length}
          </p>
        </div>

        {/* Next Button */}
        {images.length > 1 && (
          <button
            onClick={() => onNavigate((currentIndex + 1) % images.length)}
            aria-label="Next image"
            className="absolute right-2 sm:-right-12 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-primary text-white hover:text-neutral p-3 rounded-full transition-all focus:outline-none"
          >
            <CaretRight size={24} />
          </button>
        )}
      </div>
    </div>
  );
}
