import { AlertTriangle, BarChart3, CheckCircle2, Users } from "lucide-react";
import type { KelompokSasaran } from "@/lib/constants";
import type { RingkasanKelompok } from "@/lib/pendampingan";
import { getKelompokAccentTheme } from "@/lib/pendampingan-theme";

interface RingkasanCardsProps {
  ringkasan: RingkasanKelompok;
  kelompok?: KelompokSasaran;
}

export function RingkasanCards({ ringkasan, kelompok = "catin" }: RingkasanCardsProps) {
  const theme = getKelompokAccentTheme(kelompok);
  const capaianClamped = Math.min(100, Math.max(0, ringkasan.capaianKota));

  return (
    <section
      aria-label={`Ringkasan capaian ${ringkasan.labelKelompok}`}
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div className="sigap-card-interactive relative overflow-hidden p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              Total Sasaran
            </span>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-sigap-navy tabular-nums sm:text-3xl dark:text-white">
              {ringkasan.totalSasaran.toLocaleString("id-ID")}
            </p>
          </div>
          <span
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${theme.iconBoxClass}`}
          >
            <Users className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">
          Kelompok {ringkasan.labelKelompok}
        </p>
        <div aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-1 ${theme.statBorderClass}`} />
      </div>

      <div className="sigap-card-interactive relative overflow-hidden p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              Sudah Didampingi
            </span>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-sigap-navy tabular-nums sm:text-3xl dark:text-white">
              {ringkasan.totalDidampingi.toLocaleString("id-ID")}
            </p>
          </div>
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sigap-mint text-sigap-teal dark:bg-emerald-950/70 dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">
          Tercatat oleh kader TPK
        </p>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-emerald-600/80 dark:bg-emerald-500" />
      </div>

      <div className="sigap-card-interactive relative overflow-hidden p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              Capaian Kota
            </span>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-sigap-teal tabular-nums sm:text-3xl dark:text-teal-300">
              {ringkasan.capaianKota.toLocaleString("id-ID", {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}
              %
            </p>
          </div>
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sigap-blue text-sigap-navy dark:bg-sky-950/70 dark:text-sky-300">
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full rounded-full ${theme.barFillClass}`}
              style={{ width: `${capaianClamped}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
            Target minimal capaian: <strong>70%</strong>
          </p>
        </div>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-sky-600/70 dark:bg-sky-500" />
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-amber-300/90 bg-sigap-amber/85 p-5 shadow-[0_1px_2px_rgba(23,43,58,0.04),0_8px_24px_-14px_rgba(180,83,9,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400 motion-reduce:hover:translate-y-0 dark:border-amber-700/80 dark:bg-amber-950/40">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-xs font-bold tracking-wide text-amber-900 uppercase dark:text-amber-200">
              Capaian &lt; 70%
            </span>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-amber-950 tabular-nums sm:text-3xl dark:text-amber-100">
              {ringkasan.kecamatanDiBawah70} Kecamatan
            </p>
          </div>
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-200/85 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-3 text-xs text-amber-900 dark:text-amber-300">
          Dari {ringkasan.totalKecamatan} kecamatan di Kota Semarang
        </p>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-amber-500 dark:bg-amber-500/80" />
      </div>
    </section>
  );
}
