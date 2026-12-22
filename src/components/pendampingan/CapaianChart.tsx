import { AlertTriangle, BarChart3, CheckCircle2 } from "lucide-react";
import type { KelompokSasaran } from "@/lib/constants";
import type { PendampinganKecamatanItem } from "@/lib/pendampingan";
import { getKelompokAccentTheme } from "@/lib/pendampingan-theme";

interface CapaianChartProps {
  items: PendampinganKecamatanItem[];
  kelompok: KelompokSasaran;
  labelKelompok: string;
}

function getShortKecamatanName(nama: string): string {
  return nama.replace(/^Semarang\s+/i, "Smg. ");
}

export function CapaianChart({ items, kelompok, labelKelompok }: CapaianChartProps) {
  if (items.length === 0) return null;

  const theme = getKelompokAccentTheme(kelompok);
  const memenuhiTarget = items.filter((i) => !i.diBawahTarget).length;
  const diBawahTarget = items.filter((i) => i.diBawahTarget).length;

  return (
    <section
      aria-labelledby="grafik-capaian-heading"
      className="sigap-card p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-slate-200/80 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${theme.iconBoxClass}`}
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2
              id="grafik-capaian-heading"
              className="text-base font-bold text-sigap-navy sm:text-lg dark:text-white"
            >
              Visualisasi Grafik Capaian — {labelKelompok}
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Perbandingan persentase capaian seluruh {items.length} kecamatan terhadap garis target
            minimal 70%.
          </p>
        </div>

        {/* Legenda Status */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 ${theme.badgeClass}`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            &ge; 70%: {memenuhiTarget} Kec.
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-sigap-amber px-3 py-1 text-amber-950 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            &lt; 70%: {diBawahTarget} Kec.
          </span>
        </div>
      </div>

      {/* Area Grafik Batang Vertikal Responsif */}
      <div className="mt-5 overflow-x-auto pb-2">
        <div className="relative min-w-[660px] pt-6">
          {/* Garis bantu persentase (100%, 70% Target, 50%, 0%) */}
          <div className="relative h-56 border-b border-slate-200 pl-10 dark:border-slate-800">
            {/* Grid 100% */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 flex items-center"
            >
              <span className="w-9 pr-2 text-right font-mono text-[10px] text-slate-400">100%</span>
              <div className="h-px flex-1 border-t border-dashed border-slate-200 dark:border-slate-800" />
            </div>

            {/* Garis Target 70% (30% dari atas) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-[30%] z-10 flex items-center"
            >
              <span className="w-9 pr-2 text-right font-mono text-[10px] font-bold text-amber-700 dark:text-amber-400">
                70%
              </span>
              <div className="h-px flex-1 border-t-2 border-dashed border-amber-500/80 dark:border-amber-400/75" />
            </div>

            {/* Grid 50% */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-[50%] flex items-center"
            >
              <span className="w-9 pr-2 text-right font-mono text-[10px] text-slate-400">50%</span>
              <div className="h-px flex-1 border-t border-dashed border-slate-200/80 dark:border-slate-800/80" />
            </div>

            {/* Grid 0% */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center"
            >
              <span className="w-9 pr-2 text-right font-mono text-[10px] text-slate-400">0%</span>
            </div>

            {/* Batang per Kecamatan */}
            <div className="relative z-20 flex h-full items-end gap-1.5 px-2">
              {items.map((item) => {
                const heightPct = Math.min(100, Math.max(2, item.capaian));
                const persenLabel = item.capaian.toLocaleString("id-ID", {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                });

                return (
                  <div
                    key={item.id}
                    className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                    title={`Kec. ${item.kecamatan}: ${persenLabel}% (${item.didampingi.toLocaleString("id-ID")} / ${item.sasaran.toLocaleString("id-ID")})`}
                  >
                    <span
                      className={`mb-1 font-mono text-[10px] font-bold tabular-nums transition-transform duration-150 group-hover:-translate-y-0.5 ${
                        item.diBawahTarget
                          ? "text-amber-800 dark:text-amber-300"
                          : "text-sigap-navy dark:text-slate-200"
                      }`}
                    >
                      {persenLabel}
                    </span>
                    <div
                      className={`w-full max-w-[30px] rounded-t-lg transition-all duration-300 group-hover:brightness-110 ${
                        item.diBawahTarget
                          ? "bg-gradient-to-t from-amber-600 to-amber-400 dark:from-amber-600 dark:to-amber-400"
                          : theme.chartBarClass
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Label Nama Kecamatan */}
          <div className="mt-2 flex gap-1.5 pl-12 pr-2">
            {items.map((item) => (
              <div key={item.id} className="min-w-0 flex-1 text-center">
                <span
                  className={`block truncate text-[10px] font-semibold ${
                    item.diBawahTarget
                      ? "text-amber-900 dark:text-amber-300"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                  title={item.kecamatan}
                >
                  {getShortKecamatanName(item.kecamatan)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
