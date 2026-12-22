"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  ImageIcon,
  MapPin,
  Stethoscope,
  Users,
} from "lucide-react";
import type { HeroSlide, HeroSlideIcon } from "@/lib/hero-slides";

interface HeroCarouselProps {
  slides: HeroSlide[];
  autoPlayIntervalMs?: number;
}

function SlideThemeIcon({ icon }: { icon: HeroSlideIcon }) {
  if (icon === "stethoscope") {
    return <Stethoscope className="h-7 w-7 text-sigap-teal dark:text-teal-300" aria-hidden="true" />;
  }
  if (icon === "users") {
    return <Users className="h-7 w-7 text-sigap-teal dark:text-teal-300" aria-hidden="true" />;
  }
  return <HeartHandshake className="h-7 w-7 text-sigap-teal dark:text-teal-300" aria-hidden="true" />;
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
}: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const totalSlides = slides.length;

  const goToNext = useCallback(() => {
    if (totalSlides <= 1) return;
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goToPrev = useCallback(() => {
    if (totalSlides <= 1) return;
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goToSlide = useCallback(
    (index: number) => {
      if (index < 0 || index >= totalSlides) return;
      setActiveIndex(index);
    },
    [totalSlides]
  );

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
    if (totalSlides <= 1 || isPaused || prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, autoPlayIntervalMs);

    return () => window.clearInterval(timer);
  }, [activeIndex, autoPlayIntervalMs, isPaused, prefersReducedMotion, totalSlides]);

  if (totalSlides === 0) {
    return null;
  }

  const activeSlide = slides[activeIndex];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Galeri kegiatan pelayanan KB dan pendampingan keluarga Kota Semarang"
      tabIndex={0}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          goToPrev();
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          goToNext();
        }
      }}
      className="group relative w-full max-w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_36px_-18px_rgba(23,43,58,0.28)] dark:border-slate-800 dark:bg-[#111C26] dark:shadow-[0_18px_42px_-18px_rgba(0,0,0,0.65)]"
    >
      {/* Area Foto Full-Bleed 16:10 (memenuhi seluruh area bingkai tanpa celah) */}
      <div className="relative aspect-[16/10] min-h-[250px] w-full overflow-hidden bg-sigap-navy/5 sm:min-h-[320px] dark:bg-slate-900">
        {slides.map((slide, index) => {
          const isActive = index === activeIndex;
          const hasValidImage = Boolean(slide.imageSrc) && !failedImages[slide.id];

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 h-full w-full transition-all duration-700 ease-out motion-reduce:transition-none ${
                isActive
                  ? "z-10 scale-100 opacity-100"
                  : "pointer-events-none z-0 scale-[1.03] opacity-0 motion-reduce:scale-100"
              }`}
            >
              {hasValidImage && slide.imageSrc ? (
                <>
                  <Image
                    src={slide.imageSrc}
                    alt={slide.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 580px"
                    priority={index === 0}
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [slide.id]: true,
                      }))
                    }
                    className="h-full w-full object-cover object-center"
                  />
                  {/* Gradasi lembut bawah agar teks keterbacaan kontras tinggi */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-sigap-navy/90 via-sigap-navy/30 to-sigap-navy/5"
                  />
                </>
              ) : (
                <div
                  className={`relative flex h-full w-full flex-col justify-between bg-gradient-to-br p-5 sm:p-6 ${PLACEHOLDER_BACKGROUNDS[slide.icon]}`}
                >
                  <div className="relative flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-sigap-teal/20 bg-white/90 px-3 py-1 text-xs font-semibold text-sigap-teal dark:border-teal-800/80 dark:bg-slate-900/85 dark:text-teal-300">
                      {slide.badge}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/85 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-300">
                      <ImageIcon className="h-3.5 w-3.5 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
                      Foto {index + 1} / {totalSlides}
                    </span>
                  </div>

                  <div className="relative my-auto flex flex-col items-center px-10 py-2 text-center sm:px-12">
                    <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-sigap-teal/20 bg-white shadow-sm sm:h-14 sm:w-14 dark:border-teal-800/80 dark:bg-slate-900/90">
                      <SlideThemeIcon icon={slide.icon} />
                    </div>
                    <p className="mt-3 text-sm font-bold text-sigap-navy sm:text-lg dark:text-white">
                      {slide.title}
                    </p>
                    <p className="mt-1 line-clamp-2 max-w-sm text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                      {slide.caption}
                    </p>
                  </div>
                </div>
              )}

              {/* Overlay informasi kegiatan saat foto asli tampil */}
              {hasValidImage && (
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 text-white">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-sigap-teal/95 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white shadow-xs">
                      {slide.badge}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white/95 backdrop-blur-xs">
                      <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {slide.location}
                    </span>
                  </div>
                  <p className="mt-2 text-base font-bold leading-snug tracking-tight sm:text-lg">
                    {slide.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-100/90 sm:text-sm">
                    {slide.caption}
                  </p>
                </div>
              )}
            </div>
          );
        })}

        {/* Tombol Navigasi Sebelumnya & Berikutnya */}
        <button
          type="button"
          onClick={goToPrev}
          aria-label="Foto sebelumnya"
          className="absolute top-1/2 left-3 z-20 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-sigap-navy/55 text-white shadow-sm backdrop-blur-sm transition hover:bg-sigap-teal hover:border-sigap-teal focus-visible:opacity-100 sm:h-10 sm:w-10"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={goToNext}
          aria-label="Foto berikutnya"
          className="absolute top-1/2 right-3 z-20 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-sigap-navy/55 text-white shadow-sm backdrop-blur-sm transition hover:bg-sigap-teal hover:border-sigap-teal focus-visible:opacity-100 sm:h-10 sm:w-10"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Bilah Indikator Bawah yang Minimalis */}
      <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 bg-white px-4 py-3 sm:px-5 dark:border-slate-800 dark:bg-[#111C26]">
        <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span
            className="inline-flex h-2 w-2 shrink-0 rounded-full bg-sigap-teal dark:bg-teal-400"
            aria-hidden="true"
          />
          <span className="truncate font-semibold text-sigap-navy dark:text-slate-100">
            {activeSlide.badge}
          </span>
          <span className="hidden text-slate-400 sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="hidden truncate sm:inline">{activeSlide.location}</span>
        </div>

        <div
          role="tablist"
          aria-label="Pilih foto kegiatan"
          className="flex items-center gap-2"
        >
          {slides.map((slide, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Tampilkan foto ${index + 1}: ${slide.title}`}
                onClick={() => goToSlide(index)}
                className={`h-2 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                  isActive
                    ? "w-7 bg-sigap-teal dark:bg-teal-400"
                    : "w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700 dark:hover:bg-slate-500"
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
