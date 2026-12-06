import { AlertTriangle, BarChart3, CheckCircle2, Users } from "lucide-react";
import type { RingkasanKelompok } from "@/lib/pendampingan";

interface RingkasanCardsProps {
  ringkasan: RingkasanKelompok;
}

export function RingkasanCards({ ringkasan }: RingkasanCardsProps) {
  return (
    <section
      aria-label={`Ringkasan capaian ${ringkasan.labelKelompok}`}
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-400">
          <span className="text-sm font-medium">Total Sasaran</span>
          <Users className="h-5 w-5 shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
        </div>
        <p className="mt-2.5 text-2xl font-bold text-slate-900 dark:text-white">
          {ringkasan.totalSasaran.toLocaleString("id-ID")}
        </p>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Kelompok {ringkasan.labelKelompok}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-400">
          <span className="text-sm font-medium">Sudah Didampingi</span>
          <CheckCircle2
            className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400"
            aria-hidden="true"
          />
        </div>
        <p className="mt-2.5 text-2xl font-bold text-slate-900 dark:text-white">
          {ringkasan.totalDidampingi.toLocaleString("id-ID")}
        </p>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Tercatat oleh kader TPK
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-400">
          <span className="text-sm font-medium">Capaian Kota</span>
          <BarChart3
            className="h-5 w-5 shrink-0 text-teal-700 dark:text-teal-400"
            aria-hidden="true"
          />
        </div>
        <p className="mt-2.5 text-2xl font-bold text-slate-900 dark:text-white">
          {ringkasan.capaianKota.toLocaleString("id-ID", {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          })}
          %
        </p>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Target minimal capaian: 70%
        </p>
      </div>

      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 shadow-xs sm:p-5 dark:border-amber-700/80 dark:bg-amber-950/40">
        <div className="flex items-center justify-between gap-2 text-amber-900 dark:text-amber-200">
          <span className="text-sm font-semibold">Capaian &lt; 70%</span>
          <AlertTriangle
            className="h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400"
            aria-hidden="true"
          />
        </div>
        <p className="mt-2.5 text-2xl font-bold text-amber-950 dark:text-amber-100">
          {ringkasan.kecamatanDiBawah70} Kecamatan
        </p>
        <p className="mt-1 text-xs text-amber-900 dark:text-amber-300">
          Dari {ringkasan.totalKecamatan} kecamatan di Kota Semarang
        </p>
      </div>
    </section>
  );
}
