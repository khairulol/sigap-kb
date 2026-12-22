"use client";

import { useState } from "react";
import { AlertTriangle, BarChart3, Building2, CheckCircle2, FileText } from "lucide-react";
import type { AdminPpidSummary } from "@/lib/admin-data";
import type {
  DashboardDistribusiItem,
  DashboardKecamatanCapaian,
} from "@/lib/admin-dashboard";

interface AdminDashboardChartsProps {
  capaianKecamatan: DashboardKecamatanCapaian[];
  ppidSummary: AdminPpidSummary;
  distribusiFaskesJenis: DashboardDistribusiItem[];
  distribusiFaskesKepemilikan: DashboardDistribusiItem[];
  distribusiFaskesKecamatan: DashboardDistribusiItem[];
  totalFaskesAktif: number;
}

type FilterCapaian = "semua" | "bawah70" | "target";
type TabFaskes = "jenis" | "kepemilikan" | "kecamatan";

function shortKecamatan(name: string): string {
  return name.replace(/^Semarang\s+/i, "Smg. ");
}

const PPID_SEGMENTS = [
  {
    key: "diterima" as const,
    label: "Diterima",
    desc: "Menunggu verifikasi",
    stroke: "#1C5D99",
    dotClass: "bg-[#1C5D99]",
    barClass: "bg-[#1C5D99] dark:bg-sky-500",
  },
  {
    key: "diverifikasi" as const,
    label: "Diverifikasi",
    desc: "Siap diproses unit",
    stroke: "#172B3A",
    dotClass: "bg-sigap-navy dark:bg-indigo-400",
    barClass: "bg-sigap-navy dark:bg-indigo-400",
  },
  {
    key: "diproses" as const,
    label: "Diproses",
    desc: "Sedang disiapkan",
    stroke: "#D97706",
    dotClass: "bg-amber-600 dark:bg-amber-400",
    barClass: "bg-amber-500 dark:bg-amber-400",
  },
  {
    key: "dikirim" as const,
    label: "Dikirim",
    desc: "Selesai ditindaklanjuti",
    stroke: "#087F73",
    dotClass: "bg-sigap-teal dark:bg-teal-400",
    barClass: "bg-sigap-teal dark:bg-teal-400",
  },
];

export function AdminDashboardCharts({
  capaianKecamatan,
  ppidSummary,
  distribusiFaskesJenis,
  distribusiFaskesKepemilikan,
  distribusiFaskesKecamatan,
  totalFaskesAktif,
}: AdminDashboardChartsProps) {
  const [filterCapaian, setFilterCapaian] = useState<FilterCapaian>("semua");
  const [selectedKec, setSelectedKec] = useState<string | null>(
    capaianKecamatan[0]?.kecamatan ?? null
  );
  const [hoveredPpidKey, setHoveredPpidKey] = useState<string | null>(null);
  const [faskesTab, setFaskesTab] = useState<TabFaskes>("jenis");

  const filteredKecamatan = capaianKecamatan.filter((item) => {
    if (filterCapaian === "bawah70") return item.diBawahTarget;
    if (filterCapaian === "target") return !item.diBawahTarget;
    return true;
  });

  const inspectedKec =
    filteredKecamatan.find((k) => k.kecamatan === selectedKec) ?? filteredKecamatan[0] ?? null;

  // Perhitungan segmen SVG Donut Chart PPID
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const totalPpid = ppidSummary.total;

  let cumulativeOffset = 0;
  const donutSlices = PPID_SEGMENTS.map((seg) => {
    const count = ppidSummary[seg.key];
    const ratio = totalPpid > 0 ? count / totalPpid : 0;
    const dashLength = ratio * circumference;
    const slice = {
      ...seg,
      count,
      persentase: totalPpid > 0 ? Math.round((count / totalPpid) * 1000) / 10 : 0,
      dashArray: `${dashLength} ${circumference}`,
      dashOffset: -cumulativeOffset,
    };
    cumulativeOffset += dashLength;
    return slice;
  });

  const activeFaskesRows =
    faskesTab === "jenis"
      ? distribusiFaskesJenis
      : faskesTab === "kepemilikan"
        ? distribusiFaskesKepemilikan
        : distribusiFaskesKecamatan.slice(0, 8);

  const maxFaskesJumlah = Math.max(1, ...activeFaskesRows.map((r) => r.jumlah));

  return (
    <div className="space-y-6">
      {/* 1. Grafik Capaian Pendampingan 16 Kecamatan (Lebar Penuh) */}
      <section aria-labelledby="admin-chart-pendampingan-heading" className="sigap-card p-5 sm:p-6">
        <div className="flex flex-col gap-3 border-b border-slate-200/80 pb-4 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sigap-mint text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
              <BarChart3 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="admin-chart-pendampingan-heading"
                className="text-base font-extrabold text-sigap-navy sm:text-lg dark:text-white"
              >
                Grafik Capaian Pendampingan 16 Kecamatan
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                Gabungan 4 kelompok sasaran TPK. Klik atau arahkan kursor pada batang untuk melihat
                detail kecamatan.
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Filter grafik capaian kecamatan"
            className="flex flex-wrap gap-1.5"
          >
            {[
              { id: "semua" as const, label: `Semua (${capaianKecamatan.length})` },
              {
                id: "bawah70" as const,
                label: `< 70% (${capaianKecamatan.filter((k) => k.diBawahTarget).length})`,
              },
              {
                id: "target" as const,
                label: `>= 70% (${capaianKecamatan.filter((k) => !k.diBawahTarget).length})`,
              },
            ].map((tab) => {
              const active = filterCapaian === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterCapaian(tab.id)}
                  aria-pressed={active}
                  className={`inline-flex h-8 items-center rounded-lg px-3 text-xs font-semibold transition ${
                    active
                      ? "bg-sigap-teal text-white shadow-2xs dark:bg-teal-600"
                      : "border border-slate-200 bg-sigap-bg text-slate-700 hover:border-sigap-teal/40 hover:bg-sigap-mint/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Panel Inspeksi Interaktif Kecamatan Terpilih */}
        {inspectedKec && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-sigap-bg/80 px-4 py-3 text-xs sm:text-sm dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-extrabold text-sigap-navy dark:text-white">
                Kec. {inspectedKec.kecamatan}
              </span>
              {inspectedKec.diBawahTarget ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-sigap-amber px-2.5 py-0.5 text-[11px] font-bold text-amber-950 dark:bg-amber-950/80 dark:text-amber-200">
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                  Perlu Perhatian (&lt; 70%)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-sigap-mint px-2.5 py-0.5 text-[11px] font-bold text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  Memenuhi Target
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-4 tabular-nums">
              <span className="text-slate-600 dark:text-slate-400">
                Didampingi:{" "}
                <strong className="text-sigap-navy dark:text-white">
                  {inspectedKec.didampingi.toLocaleString("id-ID")}
                </strong>{" "}
                / {inspectedKec.sasaran.toLocaleString("id-ID")}
              </span>
              <span
                className={`font-extrabold ${
                  inspectedKec.diBawahTarget
                    ? "text-amber-800 dark:text-amber-300"
                    : "text-sigap-teal dark:text-teal-300"
                }`}
              >
                {inspectedKec.capaian.toLocaleString("id-ID", {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}
                %
              </span>
            </div>
          </div>
        )}

        {/* Grafik Batang */}
        <div className="mt-4 overflow-x-auto pb-2">
          <div className="relative min-w-[640px] pt-5">
            <div className="relative h-52 border-b border-slate-200 pl-10 dark:border-slate-800">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 flex items-center"
              >
                <span className="w-9 pr-2 text-right font-mono text-[10px] text-slate-400">100%</span>
                <div className="h-px flex-1 border-t border-dashed border-slate-200 dark:border-slate-800" />
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-[30%] z-10 flex items-center"
              >
                <span className="w-9 pr-2 text-right font-mono text-[10px] font-bold text-amber-700 dark:text-amber-400">
                  70%
                </span>
                <div className="h-px flex-1 border-t-2 border-dashed border-amber-500/80 dark:border-amber-400/75" />
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-[50%] flex items-center"
              >
                <span className="w-9 pr-2 text-right font-mono text-[10px] text-slate-400">50%</span>
                <div className="h-px flex-1 border-t border-dashed border-slate-200/80 dark:border-slate-800/80" />
              </div>

              <div className="relative z-20 flex h-full items-end gap-1.5 px-2">
                {filteredKecamatan.map((item) => {
                  const isSelected = inspectedKec?.kecamatan === item.kecamatan;
                  const heightPct = Math.min(100, Math.max(4, item.capaian));
                  const persenText = item.capaian.toLocaleString("id-ID", {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  });

                  return (
                    <button
                      key={item.kecamatan}
                      type="button"
                      onMouseEnter={() => setSelectedKec(item.kecamatan)}
                      onFocus={() => setSelectedKec(item.kecamatan)}
                      onClick={() => setSelectedKec(item.kecamatan)}
                      aria-label={`Kecamatan ${item.kecamatan}: capaian ${persenText}%`}
                      className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end focus:outline-none"
                    >
                      <span
                        className={`mb-1 font-mono text-[10px] font-bold tabular-nums transition-transform ${
                          isSelected ? "scale-110" : ""
                        } ${
                          item.diBawahTarget
                            ? "text-amber-800 dark:text-amber-300"
                            : "text-sigap-navy dark:text-slate-200"
                        }`}
                      >
                        {persenText}
                      </span>
                      <div
                        className={`w-full max-w-[30px] rounded-t-lg transition-all duration-200 ${
                          isSelected
                            ? "ring-2 ring-sigap-navy/35 ring-offset-1 dark:ring-white/40 dark:ring-offset-[#111C26]"
                            : "opacity-90 group-hover:opacity-100"
                        } ${
                          item.diBawahTarget
                            ? "bg-gradient-to-t from-amber-600 to-amber-400"
                            : "bg-gradient-to-t from-sigap-teal to-[#12A696] dark:from-teal-600 dark:to-teal-400"
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-2 flex gap-1.5 pl-12 pr-2">
              {filteredKecamatan.map((item) => {
                const isSelected = inspectedKec?.kecamatan === item.kecamatan;
                return (
                  <div key={item.kecamatan} className="min-w-0 flex-1 text-center">
                    <span
                      className={`block truncate text-[10px] ${
                        isSelected
                          ? "font-extrabold text-sigap-teal dark:text-teal-300"
                          : item.diBawahTarget
                            ? "font-semibold text-amber-900 dark:text-amber-300"
                            : "font-medium text-slate-600 dark:text-slate-400"
                      }`}
                      title={item.kecamatan}
                    >
                      {shortKecamatan(item.kecamatan)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2 & 3. Grafik Status PPID + Grafik Distribusi Faskes (2 Kolom) */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Grafik Status Permohonan PPID */}
        <section
          aria-labelledby="admin-chart-ppid-heading"
          className="sigap-card flex flex-col justify-between p-5 sm:p-6 lg:col-span-5"
        >
          <div className="flex items-start gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sigap-blue text-[#1C5D99] dark:bg-sky-950/70 dark:text-sky-300">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="admin-chart-ppid-heading"
                className="text-base font-extrabold text-sigap-navy dark:text-white"
              >
                Grafik Status Permohonan PPID
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                Proporsi tahap penyelesaian tiket PPID aktif.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
            {/* SVG Donut Chart */}
            <div className="relative h-36 w-36 shrink-0">
              <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90" role="img" aria-label={`Distribusi status dari total ${totalPpid} permohonan PPID`}>
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  strokeWidth="16"
                  className="stroke-slate-200/80 dark:stroke-slate-800"
                />
                {totalPpid > 0 &&
                  donutSlices.map((slice) => {
                    if (slice.count === 0) return null;
                    const highlighted = hoveredPpidKey === slice.key;
                    return (
                      <circle
                        key={slice.key}
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke={slice.stroke}
                        strokeWidth={highlighted ? 19 : 16}
                        strokeDasharray={slice.dashArray}
                        strokeDashoffset={slice.dashOffset}
                        className="cursor-pointer transition-all duration-200"
                        onMouseEnter={() => setHoveredPpidKey(slice.key)}
                        onMouseLeave={() => setHoveredPpidKey(null)}
                      />
                    );
                  })}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-extrabold text-sigap-navy tabular-nums dark:text-white">
                  {totalPpid}
                </span>
                <span className="text-[10px] font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Total Tiket
                </span>
              </div>
            </div>

            {/* Daftar Status + Progress Proporsi */}
            <ul className="w-full flex-1 space-y-3">
              {donutSlices.map((slice) => {
                const isHover = hoveredPpidKey === slice.key;
                return (
                  <li
                    key={slice.key}
                    onMouseEnter={() => setHoveredPpidKey(slice.key)}
                    onMouseLeave={() => setHoveredPpidKey(null)}
                    className={`rounded-xl px-2.5 py-1.5 transition ${
                      isHover ? "bg-sigap-bg dark:bg-slate-800/70" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="flex items-center gap-2 font-bold text-sigap-navy dark:text-slate-100">
                        <span className={`h-2.5 w-2.5 rounded-full ${slice.dotClass}`} aria-hidden="true" />
                        {slice.label}
                      </span>
                      <span className="font-mono font-bold text-sigap-navy tabular-nums dark:text-white">
                        {slice.count}{" "}
                        <span className="font-normal text-slate-500 dark:text-slate-400">
                          ({slice.persentase.toLocaleString("id-ID")}%)
                        </span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${slice.barClass}`}
                        style={{ width: `${slice.persentase}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Grafik Distribusi Fasilitas Kesehatan */}
        <section
          aria-labelledby="admin-chart-faskes-heading"
          className="sigap-card flex flex-col justify-between p-5 sm:p-6 lg:col-span-7"
        >
          <div className="flex flex-col gap-3 border-b border-slate-200/80 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sigap-mint text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="admin-chart-faskes-heading"
                  className="text-base font-extrabold text-sigap-navy dark:text-white"
                >
                  Grafik Distribusi Fasilitas Kesehatan
                </h2>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  Sebaran <strong>{totalFaskesAktif}</strong> faskes KB aktif di Kota Semarang.
                </p>
              </div>
            </div>

            <div
              role="group"
              aria-label="Mode distribusi fasilitas kesehatan"
              className="flex flex-wrap gap-1.5"
            >
              {[
                { id: "jenis" as const, label: "Jenis" },
                { id: "kepemilikan" as const, label: "Kepemilikan" },
                { id: "kecamatan" as const, label: "Top Kecamatan" },
              ].map((tab) => {
                const active = faskesTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFaskesTab(tab.id)}
                    aria-pressed={active}
                    className={`inline-flex h-8 items-center rounded-lg px-2.5 text-xs font-semibold transition ${
                      active
                        ? "bg-sigap-teal text-white shadow-2xs dark:bg-teal-600"
                        : "border border-slate-200 bg-sigap-bg text-slate-700 hover:border-sigap-teal/40 hover:bg-sigap-mint/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <ul className="mt-5 space-y-3.5">
            {activeFaskesRows.map((row) => {
              const barPct = Math.round((row.jumlah / maxFaskesJumlah) * 100);
              return (
                <li key={row.label} className="group">
                  <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className="truncate font-semibold text-sigap-navy dark:text-slate-200">
                      {row.label}
                    </span>
                    <span className="shrink-0 font-mono text-xs font-bold text-sigap-navy tabular-nums dark:text-white">
                      {row.jumlah} faskes{" "}
                      <span className="font-normal text-slate-500 dark:text-slate-400">
                        ({row.persentase.toLocaleString("id-ID")}%)
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sigap-teal to-[#12A696] transition-all duration-300 group-hover:brightness-110 dark:from-teal-600 dark:to-teal-400"
                      style={{ width: `${Math.max(4, barPct)}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
