import Link from "next/link";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { PendampinganKecamatanItem } from "@/lib/pendampingan";

interface DaftarKecamatanProps {
  items: PendampinganKecamatanItem[];
  labelKelompok: string;
  faskesCountByKecamatan?: Record<string, number>;
}

export function DaftarKecamatan({
  items,
  labelKelompok,
  faskesCountByKecamatan = {},
}: DaftarKecamatanProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        Data pendampingan belum tersedia. Jalankan skrip seed untuk mengisi data contoh.
      </div>
    );
  }

  return (
    <ul
      aria-label={`Daftar capaian 16 kecamatan untuk ${labelKelompok}`}
      className="space-y-3"
    >
      {items.map((item) => {
        const clampedWidth = Math.min(100, Math.max(0, item.capaian));
        const persenText = item.capaian.toLocaleString("id-ID", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        });

        return (
          <li
            key={item.id}
            className={`rounded-xl border p-4 transition sm:p-5 ${
              item.diBawahTarget
                ? "border-amber-300 bg-amber-50/50 dark:border-amber-800/80 dark:bg-amber-950/20"
                : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Kec. {item.kecamatan}
                  </h3>
                  {item.diBawahTarget ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400 bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-950 dark:border-amber-700 dark:bg-amber-900/70 dark:text-amber-100">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Di bawah 70%
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-200">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Memenuhi target
                    </span>
                  )}
                </div>

                <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
                  Didampingi:{" "}
                  <strong className="text-slate-900 dark:text-white">
                    {item.didampingi.toLocaleString("id-ID")}
                  </strong>{" "}
                  dari{" "}
                  <strong className="text-slate-900 dark:text-white">
                    {item.sasaran.toLocaleString("id-ID")}
                  </strong>{" "}
                  sasaran
                  {typeof faskesCountByKecamatan[item.kecamatan] === "number" && (
                    <>
                      {" · "}
                      <Link
                        href={`/faskes?kecamatan=${encodeURIComponent(item.kecamatan)}`}
                        className="font-medium text-teal-700 underline hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
                      >
                        {faskesCountByKecamatan[item.kecamatan]} faskes KB
                      </Link>
                    </>
                  )}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <span
                  className={`text-xl font-extrabold tabular-nums ${
                    item.diBawahTarget
                      ? "text-amber-900 dark:text-amber-300"
                      : "text-teal-800 dark:text-teal-300"
                  }`}
                >
                  {persenText}%
                </span>
              </div>
            </div>

            {/* Batang Capaian + Penanda Garis Target 70% */}
            <div className="mt-3">
              <div
                role="progressbar"
                aria-label={`Capaian pendampingan Kecamatan ${item.kecamatan}`}
                aria-valuenow={item.capaian}
                aria-valuemin={0}
                aria-valuemax={100}
                className="relative h-3.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
              >
                <div
                  className={`h-full rounded-full transition-all ${
                    item.diBawahTarget
                      ? "bg-amber-500 dark:bg-amber-400"
                      : "bg-teal-600 dark:bg-teal-400"
                  }`}
                  style={{ width: `${clampedWidth}%` }}
                />
                {/* Garis acuan 70% */}
                <div
                  aria-hidden="true"
                  title="Batas target 70%"
                  className="pointer-events-none absolute inset-y-0 left-[70%] w-0.5 bg-slate-700/60 dark:bg-slate-200/60"
                />
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
                <span>0%</span>
                <span>Target 70%</span>
                <span>100%</span>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
