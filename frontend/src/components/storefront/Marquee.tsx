"use client";

import React from "react";

interface MarqueeProps {
  children: React.ReactNode;
  className?: string;
}

export function Marquee({ children, className = "" }: MarqueeProps) {
  return (
    <div className={`overflow-hidden w-full ${className}`}>
      <div className="marquee-track flex items-center gap-12">
        {/* Render content twice for seamless infinite loop */}
        <div className="flex items-center gap-12 shrink-0">{children}</div>
        <div className="flex items-center gap-12 shrink-0">{children}</div>
      </div>
    </div>
  );
}
