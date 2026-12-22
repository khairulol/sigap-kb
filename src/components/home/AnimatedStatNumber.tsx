"use client";

import { useEffect, useRef, useState } from "react";

export interface AnimatedStatNumberProps {
  value: number;
  decimals?: number;
  suffix?: string;
  durationMs?: number;
  className?: string;
}

function formatIndonesianNumber(num: number, decimals: number): string {
  return num.toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function easeOutCubic(progress: number): number {
  return 1 - Math.pow(1 - progress, 3);
}

export function AnimatedStatNumber({
  value,
  decimals,
  suffix = "",
  durationMs = 1250,
  className,
}: AnimatedStatNumberProps) {
  const resolvedDecimals = decimals ?? (Number.isInteger(value) ? 0 : 1);
  const finalFormatted = formatIndonesianNumber(value, resolvedDecimals);

  const containerRef = useRef<HTMLSpanElement | null>(null);
  const hasAnimatedRef = useRef(false);
  const [displayValue, setDisplayValue] = useState<number>(value);

  useEffect(() => {
    const element = containerRef.current;

    if (typeof window === "undefined" || value === 0 || !element) {
      setDisplayValue(value);
      return;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setDisplayValue(value);
      return;
    }

    let frameId: number | null = null;
    hasAnimatedRef.current = false;

    const startAnimation = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;

      const factor = Math.pow(10, resolvedDecimals);
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);

        if (progress >= 1) {
          setDisplayValue(value);
          frameId = null;
          return;
        }

        const eased = easeOutCubic(progress);
        const current = Math.round(eased * value * factor) / factor;
        setDisplayValue(current);
        frameId = window.requestAnimationFrame(step);
      };

      setDisplayValue(0);
      frameId = window.requestAnimationFrame(step);
    };

    if (typeof IntersectionObserver === "undefined") {
      startAnimation();
      return () => {
        if (frameId !== null) {
          window.cancelAnimationFrame(frameId);
        }
      };
    }

    setDisplayValue(0);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            startAnimation();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [durationMs, resolvedDecimals, value]);

  const animatedFormatted = formatIndonesianNumber(displayValue, resolvedDecimals);

  return (
    <span ref={containerRef} className={`inline-block tabular-nums ${className ?? ""}`}>
      <span className="sr-only">{`${finalFormatted}${suffix}`}</span>
      <span aria-hidden="true">{`${animatedFormatted}${suffix}`}</span>
    </span>
  );
}
