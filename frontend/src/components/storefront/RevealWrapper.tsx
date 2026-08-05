"use client";

import React, { useEffect, useRef, useState } from "react";

interface RevealWrapperProps {
  children: React.ReactNode;
  className?: string;
  delay?: string;
  as?: React.ElementType;
}

export function RevealWrapper({
  children,
  className = "",
  delay,
  as: Component = "div",
}: RevealWrapperProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (ref.current) observer.unobserve(ref.current);
        }
      },
      { threshold: 0.15 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  const delayStyle = delay ? { transitionDelay: `${delay}ms` } : undefined;

  return (
    <Component
      ref={ref}
      style={delayStyle}
      className={`${className} ${isVisible ? "visible" : ""}`}
    >
      {children}
    </Component>
  );
}
