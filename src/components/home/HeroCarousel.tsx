"use client";

import Image from "next/image";
import { type ReactNode, useEffect, useState } from "react";
import type { HeroSlide, HeroSlideIcon } from "@/lib/hero-slides";

interface HeroCarouselProps {
  slides: HeroSlide[];
  autoPlayIntervalMs?: number;
  children?: ReactNode;
}

const PLACEHOLDER_BACKGROUNDS: Record<HeroSlideIcon, string> = {
  stethoscope:
    "from-sigap-mint via-white to-sigap-blue dark:from-teal-950/90 dark:via-[#111C26] dark:to-[#0B131B]",
  users:
    "from-sigap-blue via-sigap-mint/70 to-white dark:from-[#102033] dark:via-[#111C26] dark:to-[#0B131B]",
  "heart-handshake":
    "from-sigap-mint/85 via-sigap-blue/70 to-white dark:from-[#0E2426] dark:via-[#111C26] dark:to-[#0B131B]",
};

export function HeroCarousel({
  slides,
  autoPlayIntervalMs = 4500,
  children,
}: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const totalSlides = slides.length;

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (totalSlides <= 1 || prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, autoPlayIntervalMs);

    return () => window.clearInterval(timer);
  }, [autoPlayIntervalMs, prefersReducedMotion, totalSlides]);

  return (
    <section
      aria-label="Banner utama layanan SIGAP KB Kota Semarang"
      className="relative flex min-h-[450px] items-center overflow-hidden border-b border-slate-200/85 bg-[#F2FAF8] py-12 sm:py-16 lg:min-h-[520px] lg:py-20 dark:border-slate-800/90 dark:bg-[#0B131B]"
    >
      {/* 1. Lapisan Foto Full-Background (Ganti Otomatis) */}
      <div className="absolute inset-0 overflow-hidden">
        {slides.map((slide, index) => {
          const isActive = index === activeIndex;
          const hasValidImage = Boolean(slide.imageSrc) && !failedImages[slide.id];

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 h-full w-full transition-opacity duration-700 ease-out motion-reduce:transition-none ${
                isActive ? "z-0 opacity-100" : "pointer-events-none z-0 opacity-0"
              }`}
            >
              {hasValidImage && slide.imageSrc ? (
                <Image
                  src={slide.imageSrc}
                  alt={slide.alt}
                  fill
                  sizes="100vw"
                  priority={index === 0}
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [slide.id]: true,
                    }))
                  }
                  className="h-full w-full object-cover object-center lg:object-[78%_center]"
                />
              ) : (
                <div
                  className={`h-full w-full bg-gradient-to-br ${PLACEHOLDER_BACKGROUNDS[slide.icon]}`}
                />
              )}
            </div>
          );
        })}

        {/* 2. Efek Kabur (Blur) Bertahap: Kiri kabur di belakang teks, Kanan tetap jernih */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 backdrop-blur-[5px] lg:backdrop-blur-[9px]"
          style={{
            maskImage:
              "linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 32%, rgba(0,0,0,0.35) 52%, rgba(0,0,0,0) 68%)",
            WebkitMaskImage:
              "linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 32%, rgba(0,0,0,0.35) 52%, rgba(0,0,0,0) 68%)",
          }}
        />

        {/* 3. Lapisan Gradasi Menerawang (Kiri pekat agar teks jelas, Kanan transparan) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#F2FAF8]/85 lg:bg-transparent lg:bg-gradient-to-r lg:from-[#F2FAF8]/95 lg:from-15% lg:via-[#F2FAF8]/78 lg:via-46% lg:to-transparent lg:to-72% dark:bg-[#0B131B]/85 dark:lg:bg-transparent dark:lg:from-[#0B131B]/95 dark:lg:from-15% dark:lg:via-[#0E1924]/82 dark:lg:via-46% dark:lg:to-transparent dark:lg:to-72%"
        />
      </div>

      {/* 4. Konten Tagline & Deskripsi (Di Atas Lapisan Gambar) */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="max-w-lg">{children}</div>
      </div>
    </section>
  );
}