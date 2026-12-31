"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronDown, MapPin, Search, Sparkles, X } from "lucide-react";
import type { FaqItem } from "@/lib/faq";

interface FaqExplorerProps {
  items: FaqItem[];
}

const SARAN_KATA_KUNCI = [
  "gratis",
  "KTP",
  "vasektomi",
  "tubektomi",
  "Panah Asmara",
  "protein",
  "menit",
];

export function FaqExplorer({ items }: FaqExplorerProps) {
  const [query, setQuery] = useState("");
  const [openIds, setOpenIds] = useState<number[]>(() => (items[0] ? [items[0].id] : []));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.pertanyaan.toLowerCase().includes(q) ||
        item.jawaban.toLowerCase().includes(q) ||
        item.kategori.toLowerCase().includes(q)
    );
  }, [items, query]);

  function toggleItem(id: number) {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function applySuggestion(keyword: string) {
    setQuery(keyword);
  }

  return (
    <div className="space-y-5">
      {/* Kotak Pencarian Langsung */}
      <div className="sigap-card p-4 sm:p-5">
        <label
          htmlFor="faq-search-input"
          className="block text-sm font-extrabold text-sigap-navy dark:text-white"
        >
          Cari Pertanyaan atau Jawaban FAQ
        </label>
        <div className="relative mt-2.5">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400"
            aria-hidden="true"
          />
          <input
            id="faq-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik kata kunci, misalnya: gratis, KTP, vasektomi, Panah Asmara..."
            className="h-12 w-full rounded-xl border border-slate-300/90 bg-sigap-bg/70 pl-10 pr-10 text-sm text-sigap-navy placeholder:text-slate-500 focus:border-sigap-teal focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus kata kunci pencarian"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-200 hover:text-sigap-navy dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Kata Kunci Cepat */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Topik populer:
          </span>
          {SARAN_KATA_KUNCI.map((kata) => (
            <button
              key={kata}
              type="button"
              onClick={() => applySuggestion(kata)}
              className="rounded-full border border-slate-200 bg-sigap-bg px-3 py-1 text-xs font-semibold text-sigap-navy transition hover:border-sigap-teal hover:bg-sigap-mint hover:text-sigap-teal dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-teal-500 dark:hover:bg-teal-950 dark:hover:text-teal-200"
            >
              {kata}
            </button>
          ))}
        </div>

        <p aria-live="polite" className="mt-3 text-xs text-slate-600 dark:text-slate-400">
          Menampilkan <strong>{filtered.length}</strong> dari {items.length} pertanyaan
          {query.trim() ? ` untuk kata kunci "${query.trim()}"` : ""}.
        </p>
      </div>

      {/* Daftar Akordeon atau Keadaan Kosong */}
      {filtered.length === 0 ? (
        <div
          role="status"
          className="rounded-2xl border border-amber-300 bg-amber-50/70 p-6 text-center dark:border-amber-800 dark:bg-amber-950/30"
        >
          <Sparkles
            className="mx-auto h-7 w-7 text-amber-700 dark:text-amber-400"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
            Tidak ditemukan FAQ untuk &ldquo;{query.trim()}&rdquo;
          </h2>
          <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
            Coba gunakan kata kunci yang lebih singkat atau pilih salah satu saran topik berikut:
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {SARAN_KATA_KUNCI.map((kata) => (
              <button
                key={kata}
                type="button"
                onClick={() => applySuggestion(kata)}
                className="inline-flex h-9 items-center rounded-lg border border-amber-400 bg-white px-3 text-xs font-semibold text-amber-950 transition hover:bg-amber-100 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-200 dark:hover:bg-amber-950"
              >
                Cari &ldquo;{kata}&rdquo;
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="mt-4 inline-flex h-10 items-center rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            Tampilkan Semua FAQ
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item, idx) => {
            const isOpen = openIds.includes(item.id) || query.trim().length > 0;
            const btnId = `faq-btn-${item.id}`;
            const panelId = `faq-panel-${item.id}`;
            const nomor = String(idx + 1).padStart(2, "0");

            return (
              <article
                key={item.id}
                className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
                  isOpen
                    ? "border-sigap-teal/45 bg-white shadow-[0_6px_20px_-10px_rgba(15,118,110,0.18)] dark:border-teal-600 dark:bg-[#111A2C]"
                    : "border-slate-200/85 bg-white shadow-2xs hover:border-sigap-teal/35 dark:border-slate-800 dark:bg-[#111A2C] dark:hover:border-slate-700"
                }`}
              >
                <h3>
                  <button
                    id={btnId}
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="flex w-full items-start justify-between gap-3 p-4 text-left sm:p-5"
                  >
                    <span className="flex min-w-0 items-start gap-3">
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold transition ${
                          isOpen
                            ? "bg-sigap-teal text-white dark:bg-teal-500 dark:text-slate-950"
                            : "bg-sigap-mint/70 text-sigap-teal dark:bg-slate-800 dark:text-teal-300"
                        }`}
                      >
                        {nomor}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11px] font-bold tracking-wide text-sigap-teal uppercase dark:text-teal-400">
                          {item.kategori}
                        </span>
                        <span className="mt-0.5 block text-sm font-bold leading-snug text-sigap-navy sm:text-base dark:text-white">
                          {item.pertanyaan}
                        </span>
                      </span>
                    </span>

                    <ChevronDown
                      aria-hidden="true"
                      className={`mt-1 h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200 dark:text-slate-400 ${
                        isOpen ? "rotate-180 text-sigap-teal dark:text-teal-300" : ""
                      }`}
                    />
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  hidden={!isOpen}
                  className="border-t border-slate-100 bg-sigap-bg/75 px-4 py-4 sm:px-5 sm:pl-15 dark:border-slate-800 dark:bg-slate-950/50"
                >
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {item.jawaban}
                  </p>
                  {item.pertanyaan.toLowerCase().includes("panah asmara") && (
                    <div className="mt-3">
                      <Link
                        href="/faskes"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-sigap-teal underline hover:text-sigap-teal-dark dark:text-teal-400 dark:hover:text-teal-300"
                      >
                        <MapPin className="h-4 w-4" aria-hidden="true" />
                        Lihat lokasi puskesmas &amp; faskes KB di Peta Faskes
                      </Link>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
