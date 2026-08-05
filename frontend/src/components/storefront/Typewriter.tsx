"use client";

import { useEffect, useState } from "react";

const phrases = [
  "Where Heritage Meets Modern Mastery",
  "Experience Timeless Elegance",
  "A Legacy of Refined Living",
  "Your Sanctuary Awaits",
];

export function Typewriter() {
  const [text, setText] = useState("");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  useEffect(() => {
    // Check reduced motion
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      setIsReducedMotion(true);
      setText(phrases[0]);
      return;
    }

    const currentPhrase = phrases[phraseIndex];
    let timer: NodeJS.Timeout;

    if (!isDeleting && text.length < currentPhrase.length) {
      // Type next char
      timer = setTimeout(() => {
        setText(currentPhrase.slice(0, text.length + 1));
      }, 80);
    } else if (!isDeleting && text.length === currentPhrase.length) {
      // Pause at full phrase
      timer = setTimeout(() => {
        setIsDeleting(true);
      }, 2500);
    } else if (isDeleting && text.length > 0) {
      // Delete char
      timer = setTimeout(() => {
        setText(currentPhrase.slice(0, text.length - 1));
      }, 40);
    } else if (isDeleting && text.length === 0) {
      // Move to next phrase
      setIsDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % phrases.length);
    }

    return () => clearTimeout(timer);
  }, [text, phraseIndex, isDeleting]);

  return (
    <>
      {/* Stable heading for screen readers */}
      <span className="sr-only">
        Where Heritage Meets Modern Mastery
      </span>

      {/* Visual animation — decorative */}
      <span aria-hidden="true" className="inline-block min-h-[1.2em]">
        {text}
        {!isReducedMotion && (
          <span className="animate-pulse text-primary font-light ml-1">|</span>
        )}
      </span>
    </>
  );
}
