"use client";

import { useRouter } from "next/navigation";
import { FormEvent, KeyboardEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import {
  filterHeaderSuggestions,
  sanitizeSearchQuery,
} from "@/lib/search-catalog";

interface GlobalSearchProps {
  variant: "desktop" | "mobile";
  onNavigate?: () => void;
}

export function GlobalSearch({ variant, onNavigate }: GlobalSearchProps) {
  const router = useRouter();
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;
  const inputId = `${baseId}-input`;

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);

  const sanitized = useMemo(() => sanitizeSearchQuery(query), [query]);
  const suggestions = useMemo(() => filterHeaderSuggestions(sanitized, 6), [sanitized]);

  // Tambahan satu opsi terakhir untuk membuka halaman /cari lengkap
  const showAllOption = sanitized.length > 0;
  const totalOptions = suggestions.length + (showAllOption ? 1 : 0);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function navigateTo(href: string) {
    setOpen(false);
    setActiveIndex(-1);
    router.push(href);
    onNavigate?.();
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (activeIndex >= 0 && activeIndex < suggestions.length) {
      navigateTo(suggestions[activeIndex].href);
      return;
    }
    const target = sanitized ? `/cari?q=${encodeURIComponent(sanitized)}` : "/cari";
    navigateTo(target);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(0);
      } else if (totalOptions > 0) {
        setActiveIndex((prev) => (prev + 1) % totalOptions);
      }
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(totalOptions - 1);
      } else if (totalOptions > 0) {
        setActiveIndex((prev) => (prev <= 0 ? totalOptions - 1 : prev - 1));
      }
      return;
    }

    if (e.key === "Enter" && open && activeIndex >= 0) {
      e.preventDefault();
      if (activeIndex < suggestions.length) {
        navigateTo(suggestions[activeIndex].href);
      } else if (showAllOption) {
        navigateTo(`/cari?q=${encodeURIComponent(sanitized)}`);
      }
    }
  }

  const activeDescendantId =
    open && activeIndex >= 0 ? `${baseId}-opt-${activeIndex}` : undefined;

  return (
    <div ref={containerRef} className={`relative ${variant === "mobile" ? "w-full" : ""}`}>
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label={variant === "desktop" ? "Pencarian layanan global" : "Pencarian layanan ponsel"}
        className={variant === "mobile" ? "flex gap-2" : "flex items-center"}
      >
        <label htmlFor={inputId} className="sr-only">
          Cari layanan, FAQ KB, atau kecamatan
        </label>
        <div className={`relative ${variant === "mobile" ? "flex-1" : ""}`}>
          <input
            id={inputId}
            type="search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-activedescendant={activeDescendantId}
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActiveIndex(-1);
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              variant === "desktop"
                ? "Cari layanan, FAQ, kecamatan..."
                : "Cari layanan, FAQ KB, kecamatan..."
            }
            className={
              variant === "desktop"
                ? "h-10 w-44 rounded-lg border border-slate-300 bg-slate-50 pl-3 pr-9 text-sm text-slate-900 placeholder:text-slate-500 focus:border-teal-600 focus:bg-white xl:w-56 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400"
                : "h-11 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400"
            }
          />
          {variant === "desktop" && (
            <button
              type="submit"
              aria-label="Jalankan pencarian"
              className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {variant === "mobile" && (
          <button
            type="submit"
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            Cari
          </button>
        )}
      </form>

      {/* Dropdown Hasil Cepat Aksesibel */}
      {open && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Saran layanan dan halaman"
          className={`absolute right-0 z-50 mt-1.5 max-h-96 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900 ${
            variant === "desktop" ? "w-80 sm:w-96" : "left-0 w-full"
          }`}
        >
          {suggestions.length === 0 ? (
            <p className="px-3 py-2.5 text-xs text-slate-600 dark:text-slate-400">
              Tidak ada pintasan langsung untuk &ldquo;{sanitized}&rdquo;. Tekan Enter untuk
              mencari di seluruh FAQ dan data kecamatan.
            </p>
          ) : (
            suggestions.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  id={`${baseId}-opt-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseDown={(e) => {
                    // Cegah blur sebelum navigasi
                    e.preventDefault();
                    navigateTo(item.href);
                  }}
                  className={`flex w-full flex-col rounded-lg px-3 py-2.5 text-left transition ${
                    isSelected
                      ? "bg-teal-50 text-teal-950 dark:bg-teal-950 dark:text-teal-100"
                      : "text-slate-800 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold">{item.judul}</span>
                    <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {item.kategori}
                    </span>
                  </span>
                  <span className="mt-0.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                    {item.deskripsi}
                  </span>
                </button>
              );
            })
          )}

          {showAllOption && (
            <button
              id={`${baseId}-opt-${suggestions.length}`}
              type="button"
              role="option"
              aria-selected={activeIndex === suggestions.length}
              onMouseEnter={() => setActiveIndex(suggestions.length)}
              onMouseDown={(e) => {
                e.preventDefault();
                navigateTo(`/cari?q=${encodeURIComponent(sanitized)}`);
              }}
              className={`mt-1 flex w-full items-center justify-between rounded-lg border-t border-slate-200 px-3 py-2.5 text-left text-xs font-bold transition dark:border-slate-800 ${
                activeIndex === suggestions.length
                  ? "bg-teal-50 text-teal-900 dark:bg-teal-950 dark:text-teal-200"
                  : "text-teal-700 hover:bg-slate-50 dark:text-teal-400 dark:hover:bg-slate-800/70"
              }`}
            >
              <span>Lihat semua hasil untuk &ldquo;{sanitized}&rdquo;</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
