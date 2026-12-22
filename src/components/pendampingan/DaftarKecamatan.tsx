import Link from "next/link";
import { AlertTriangle, CheckCircle2, MapPin } from "lucide-react";
import type { KelompokSasaran } from "@/lib/constants";
import type { PendampinganKecamatanItem } from "@/lib/pendampingan";
import { getKelompokAccentTheme } from "@/lib/pendampingan-theme";

interface DaftarKecamatanProps {
  items: PendampinganKecamatanItem[];
  labelKelompok: string;
  kelompok?: KelompokSasaran;
  faskesCountByKecamatan?: Record<string, number>;
}

export function DaftarKecamatan({
  items,
  labelKelompok,
  kelompok = "catin",
  faskesCountByKecamatan = {},
}: DaftarKecamatanProps) {
  const theme = getKelompokAccentTheme(kelompok);

  if (items.length === 0) {
    return (
      <div className="sigap-card p-8 text-center text-sm text-slate-600 dark:text-slate-400">
        Data pendampingan belum tersedia.
      </div>
    );
  }

  return (
    <ul
      aria-label={`Daftar capaian 16 kecamatan untuk ${labelKelompok}`}
      className="grid gap-3.5 md:grid-cols-2"
    >
      {items.map((item) => {
        const clampedWidth = Math.min(100, Math.max(0, item.capaian));
        const persenText = item.capaian.toLocaleString("id-ID", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        });
        const selisihTarget = Math.max(0, 70 - item.capaian).toLocaleString("id-ID", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        });

        return (
          <li
            key={item.id}
            className={`rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 ${
              item.diBawahTarget
                ? "border-amber-300/90 bg-gradient-to-br from-sigap-amber/75 via-white to-white shadow-[0_2px_12px_-6px_rgba(180,83,9,0.18)] hover:border-amber-400 dark:border-amber-800/80 dark:from-amber-950/35 dark:via-[#111C26] dark:to-[#111C26]"
                : "sigap-card-interactive"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-extrabold text-sigap-navy dark:text-white">
                    Kec. {item.kecamatan}
                  </h3>
                  {item.diBawahTarget ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/80 bg-sigap-amber px-2.5 py-0.5 text-[11px] font-bold text-amber-950 dark:border-amber-700 dark:bg-amber-900/70 dark:text-amber-100">
                      <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                      Perlu Perhatian (-{selisihTarget}%)
                    </span>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${theme.badgeClass}`}
                    >
                      <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                      Memenuhi target
                    </span>
                  )}
                </div>

                <p className="mt-2 text-xs text-slate-600 sm:text-sm dark:text-slate-300">
                  Didampingi{" "}
                  <strong className="font-bold text-sigap-navy dark:text-white">
                    {item.didampingi.toLocaleString("id-ID")}
                  </strong>{" "}
                  dari{" "}
                  <strong className="font-bold text-sigap-navy dark:text-white">
                    {item.sasaran.toLocaleString("id-ID")}
                  </strong>{" "}
                  sasaran
                </p>
              </div>

              <div className="text-right">
                <span
                  className={`text-2xl font-extrabold tracking-tight tabular-nums ${
                    item.diBawahTarget
                      ? "text-amber-800 dark:text-amber-300"
                      : "text-sigap-teal dark:text-teal-300"
                  }`}
                >
                  {persenText}%
                </span>
              </div>
            </div>

            {/* Batang Capaian Modern + Penanda Garis Target 70% */}
            <div className="mt-4">
              <div
                role="progressbar"
                aria-label={`Capaian pendampingan Kecamatan ${item.kecamatan}`}
                aria-valuenow={item.capaian}
                aria-valuemin={0}
                aria-valuemax={100}
                className="relative h-3 w-full overflow-hidden rounded-full bg-slate-200/85 dark:bg-slate-800"
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    item.diBawahTarget
                      ? "bg-gradient-to-r from-amber-600 to-amber-400 dark:from-amber-500 dark:to-amber-300"
                      : theme.barFillClass
                  }`}
                  style={{ width: `${clampedWidth}%` }}
                />
                {/* Garis acuan target 70% */}
                <div
                  aria-hidden="true"
                  title="Batas target 70%"
                  className="pointer-events-none absolute inset-y-0 left-[70%] w-0.5 bg-sigap-navy/65 dark:bg-white/70"
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <span>0%</span>
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Target 70%
                </span>
                <span>100%</span>
              </div>
            </div>

            {typeof faskesCountByKecamatan[item.kecamatan] === "number" && (
              <div className="mt-3.5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800/80">
                <span className="text-slate-500 dark:text-slate-400">
                  Dukungan layanan wilayah
                </span>
                <Link
                  href={`/faskes?kecamatan=${encodeURIComponent(item.kecamatan)}`}
                  className="inline-flex items-center gap-1 font-semibold text-sigap-teal transition hover:underline dark:text-teal-400"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {faskesCountByKecamatan[item.kecamatan]} faskes KB
                </Link>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
