import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  Megaphone,
  Users,
} from "lucide-react";
import { getAdminSession } from "@/lib/admin-auth";
import { getAdminDashboardData, type AktivitasTipe } from "@/lib/admin-dashboard";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminDashboardCharts } from "@/components/admin/AdminDashboardCharts";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dasbor Admin — Ringkasan",
  description:
    "Dasbor administratif SIGAP KB Kota Semarang: ringkasan pendampingan keluarga, permohonan PPID, fasilitas kesehatan, dan aktivitas terbaru.",
};

function formatTanggalHariIni(): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

function formatWaktuSingkat(iso: string): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getAktivitasBadgeStyle(tipe: AktivitasTipe): string {
  switch (tipe) {
    case "ppid_baru":
      return "bg-sigap-blue text-[#1C5D99] dark:bg-sky-950/70 dark:text-sky-300";
    case "ppid_status":
      return "bg-sigap-mint text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300";
    case "faskes":
      return "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300";
    case "pendampingan":
      return "bg-sigap-amber text-amber-900 dark:bg-amber-950/70 dark:text-amber-200";
    case "pengumuman":
      return "bg-slate-100 text-sigap-navy dark:bg-slate-800 dark:text-slate-200";
  }
}

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const data = getAdminDashboardData();
  const {
    ringkasanPendampingan,
    ppidSummary,
    faskesCounts,
    pengumumanStats,
    capaianKecamatan,
    distribusiFaskesJenis,
    distribusiFaskesKepemilikan,
    distribusiFaskesKecamatan,
    ppidMenungguVerifikasi,
    aktivitasTerbaru,
  } = data;

  const kecamatanDiBawah70List = capaianKecamatan.filter((k) => k.diBawahTarget);
  const capaianClamped = Math.min(100, Math.max(0, ringkasanPendampingan.rataRataCapaian));
  const tanggalHariIni = formatTanggalHariIni();

  return (
    <AdminShell username={session.username}>
      <div className="space-y-7">
        {/* A. Welcome Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-sigap-teal/20 bg-gradient-to-br from-sigap-navy via-[#173947] to-sigap-teal p-6 text-white shadow-[0_14px_34px_-18px_rgba(23,43,58,0.55)] sm:p-7">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="min-w-0 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-semibold text-sigap-mint backdrop-blur-xs">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  {tanggalHariIni}
                </span>
                <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 font-medium text-slate-100">
                  Periode Data: {ringkasanPendampingan.periode}
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Selamat datang, {session.username}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-100/90">
                Dasbor administratif SIGAP KB Kota Semarang untuk memantau capaian pendampingan
                keluarga di {ringkasanPendampingan.totalKecamatan} kecamatan, menindaklanjuti
                permohonan PPID, dan mengelola fasilitas kesehatan KB secara terpadu.
              </p>
            </div>

            {/* Statistik Ringkas Database di Banner */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:grid-cols-2 xl:min-w-[300px]">
              <div className="rounded-xl bg-white/12 px-3.5 py-2.5 backdrop-blur-xs">
                <p className="text-[11px] font-medium text-sigap-mint/90">Kecamatan &lt; 70%</p>
                <p className="mt-0.5 text-lg font-extrabold tabular-nums">
                  {ringkasanPendampingan.kecamatanDiBawah70} / {ringkasanPendampingan.totalKecamatan}
                </p>
              </div>
              <div className="rounded-xl bg-white/12 px-3.5 py-2.5 backdrop-blur-xs">
                <p className="text-[11px] font-medium text-sigap-mint/90">PPID Menunggu</p>
                <p className="mt-0.5 text-lg font-extrabold tabular-nums">
                  {ppidSummary.diterima} Tiket
                </p>
              </div>
              <div className="rounded-xl bg-white/12 px-3.5 py-2.5 backdrop-blur-xs">
                <p className="text-[11px] font-medium text-sigap-mint/90">Faskes Aktif</p>
                <p className="mt-0.5 text-lg font-extrabold tabular-nums">
                  {faskesCounts.aktif} / {faskesCounts.total}
                </p>
              </div>
              <div className="rounded-xl bg-white/12 px-3.5 py-2.5 backdrop-blur-xs">
                <p className="text-[11px] font-medium text-sigap-mint/90">Pengumuman Terbit</p>
                <p className="mt-0.5 text-lg font-extrabold tabular-nums">
                  {pengumumanStats.terbit} Item
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* B. Statistik Utama (5 KPI Cards) */}
        <section aria-labelledby="statistik-utama-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="statistik-utama-heading"
              className="text-base font-extrabold text-sigap-navy sm:text-lg dark:text-white"
            >
              Statistik Utama
            </h2>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Sumber data langsung SQLite SIGAP KB
            </span>
          </div>

          <div className="mt-3.5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {/* 1. Total Sasaran */}
            <div className="sigap-card-interactive relative overflow-hidden p-4 sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Total Sasaran
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sigap-mint text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
                  <Users className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2.5 text-2xl font-extrabold text-sigap-navy tabular-nums dark:text-white">
                {ringkasanPendampingan.totalSasaran.toLocaleString("id-ID")}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                4 kelompok sasaran TPK
              </p>
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-sigap-teal/80" />
            </div>

            {/* 2. Sudah Didampingi */}
            <div className="sigap-card-interactive relative overflow-hidden p-4 sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Sudah Didampingi
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sigap-mint text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2.5 text-2xl font-extrabold text-sigap-navy tabular-nums dark:text-white">
                {ringkasanPendampingan.totalDidampingi.toLocaleString("id-ID")}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Keluarga terlayani TPK
              </p>
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-emerald-600/80" />
            </div>

            {/* 3. Capaian Kota */}
            <div className="sigap-card-interactive relative overflow-hidden p-4 sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Capaian Kota
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sigap-blue text-sigap-navy dark:bg-sky-950/70 dark:text-sky-300">
                  <BarChart3 className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2.5 text-2xl font-extrabold text-sigap-teal tabular-nums dark:text-teal-300">
                {ringkasanPendampingan.rataRataCapaian.toLocaleString("id-ID", {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}
                %
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-sigap-teal dark:bg-teal-400"
                  style={{ width: `${capaianClamped}%` }}
                />
              </div>
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-[#1C5D99]/80" />
            </div>

            {/* 4. Total Faskes Aktif */}
            <div className="sigap-card-interactive relative overflow-hidden p-4 sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Faskes Aktif
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sigap-mint text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2.5 text-2xl font-extrabold text-sigap-navy tabular-nums dark:text-white">
                {faskesCounts.aktif.toLocaleString("id-ID")}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {faskesCounts.nonaktif} nonaktif · total {faskesCounts.total}
              </p>
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-sigap-teal/75" />
            </div>

            {/* 5. Total Permohonan PPID */}
            <div className="sigap-card-interactive relative overflow-hidden p-4 sm:p-5 sm:col-span-2 lg:col-span-1">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Permohonan PPID
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sigap-blue text-[#1C5D99] dark:bg-sky-950/70 dark:text-sky-300">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2.5 text-2xl font-extrabold text-sigap-navy tabular-nums dark:text-white">
                {ppidSummary.total.toLocaleString("id-ID")}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {ppidSummary.dikirim} selesai · {ppidSummary.diterima} baru
              </p>
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-sigap-navy/80 dark:bg-sky-500" />
            </div>
          </div>
        </section>

        {/* C. Visualisasi Data (3 Grafik Interaktif) */}
        <AdminDashboardCharts
          capaianKecamatan={capaianKecamatan}
          ppidSummary={ppidSummary}
          distribusiFaskesJenis={distribusiFaskesJenis}
          distribusiFaskesKepemilikan={distribusiFaskesKepemilikan}
          distribusiFaskesKecamatan={distribusiFaskesKecamatan}
          totalFaskesAktif={faskesCounts.aktif}
        />

        {/* D. Aktivitas Terbaru & E. Perlu Perhatian */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* D. Aktivitas Terbaru */}
          <section
            aria-labelledby="aktivitas-terbaru-heading"
            className="sigap-card p-5 sm:p-6 lg:col-span-7"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sigap-mint text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
                  <Activity className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="aktivitas-terbaru-heading"
                    className="text-base font-extrabold text-sigap-navy dark:text-white"
                  >
                    Aktivitas Terbaru
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Riwayat permohonan PPID, perubahan status, dan pembaruan data terbaru.
                  </p>
                </div>
              </div>
              <Link
                href="/admin/ppid"
                className="text-xs font-semibold text-sigap-teal hover:underline dark:text-teal-400"
              >
                Kelola PPID
              </Link>
            </div>

            {aktivitasTerbaru.length === 0 ? (
              <p className="mt-5 rounded-xl bg-sigap-bg p-5 text-center text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-400">
                Belum ada catatan aktivitas administrasi terbaru.
              </p>
            ) : (
              <ol className="mt-4 divide-y divide-slate-100 dark:divide-slate-800/80">
                {aktivitasTerbaru.map((item) => (
                  <li key={item.id} className="py-3.5 first:pt-1 last:pb-0">
                    <Link
                      href={item.href}
                      className="group flex flex-col gap-1.5 rounded-xl p-2 -mx-2 transition hover:bg-sigap-bg/90 dark:hover:bg-slate-800/50"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${getAktivitasBadgeStyle(item.tipe)}`}
                        >
                          {item.labelTipe}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {formatWaktuSingkat(item.waktu)}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-sigap-navy group-hover:text-sigap-teal dark:text-white dark:group-hover:text-teal-300">
                        {item.judul}
                      </p>
                      <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {item.detail}
                      </p>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {/* E. Perlu Perhatian */}
          <section
            aria-labelledby="perlu-perhatian-heading"
            className="space-y-4 lg:col-span-5"
          >
            {/* Panel 1: Kecamatan Capaian < 70% */}
            <div className="rounded-2xl border border-amber-300/90 bg-gradient-to-br from-sigap-amber/80 via-white to-white p-5 shadow-xs dark:border-amber-800/80 dark:from-amber-950/35 dark:via-[#111C26] dark:to-[#111C26]">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-200/85 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200">
                    <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2
                      id="perlu-perhatian-heading"
                      className="text-sm font-extrabold text-amber-950 dark:text-amber-100"
                    >
                      Perlu Perhatian: Capaian &lt; 70%
                    </h2>
                    <p className="text-xs text-amber-900/90 dark:text-amber-300">
                      {kecamatanDiBawah70List.length} kecamatan di bawah target minimal
                    </p>
                  </div>
                </div>
                <Link
                  href="/admin/pendampingan"
                  className="shrink-0 text-xs font-bold text-amber-900 hover:underline dark:text-amber-300"
                >
                  Perbarui
                </Link>
              </div>

              {kecamatanDiBawah70List.length === 0 ? (
                <p className="mt-3 rounded-xl bg-white/80 p-3 text-xs font-medium text-emerald-800 dark:bg-slate-900/70 dark:text-emerald-300">
                  Seluruh kecamatan sudah memenuhi target capaian minimal 70%.
                </p>
              ) : (
                <ul className="mt-3.5 space-y-2">
                  {kecamatanDiBawah70List.map((kec) => (
                    <li
                      key={kec.kecamatan}
                      className="flex items-center justify-between gap-2 rounded-xl border border-amber-200/90 bg-white/90 px-3 py-2 text-xs dark:border-amber-900/60 dark:bg-slate-900/80"
                    >
                      <span className="font-bold text-sigap-navy dark:text-slate-100">
                        Kec. {kec.kecamatan}
                      </span>
                      <span className="font-mono font-extrabold text-amber-800 tabular-nums dark:text-amber-300">
                        {kec.capaian.toLocaleString("id-ID", {
                          minimumFractionDigits: 1,
                          maximumFractionDigits: 1,
                        })}
                        %
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Panel 2: Permohonan PPID Menunggu Verifikasi */}
            <div className="sigap-card p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sigap-blue text-[#1C5D99] dark:bg-sky-950/70 dark:text-sky-300">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-sigap-navy dark:text-white">
                      PPID Menunggu Verifikasi
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {ppidSummary.diterima} permohonan berstatus Diterima
                    </p>
                  </div>
                </div>
                <Link
                  href="/admin/ppid"
                  className="shrink-0 text-xs font-bold text-sigap-teal hover:underline dark:text-teal-400"
                >
                  Proses
                </Link>
              </div>

              {ppidMenungguVerifikasi.length === 0 ? (
                <p className="mt-3 rounded-xl bg-sigap-mint/45 p-3 text-xs font-medium text-sigap-teal dark:bg-teal-950/40 dark:text-teal-300">
                  Tidak ada antrean permohonan baru yang menunggu verifikasi.
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {ppidMenungguVerifikasi.map((tiket) => (
                    <li
                      key={tiket.nomorTiket}
                      className="rounded-xl border border-slate-200/80 bg-sigap-bg/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-900/60"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-extrabold text-sigap-teal dark:text-teal-300">
                          {tiket.nomorTiket}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {tiket.kategoriPemohon}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-1 text-slate-700 dark:text-slate-300">
                        {tiket.rincianInformasi}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Panel 3: Tindakan Administratif Lainnya */}
            <div className="sigap-card p-5">
              <h3 className="text-sm font-extrabold text-sigap-navy dark:text-white">
                Tindakan Administratif Lainnya
              </h3>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <Link
                    href="/admin/ppid"
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-sigap-bg/70 px-3 py-2.5 transition hover:border-sigap-teal/40 hover:bg-sigap-mint/30 dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    <span className="flex items-center gap-2 font-semibold text-sigap-navy dark:text-slate-200">
                      <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                      PPID sedang diproses: <strong>{ppidSummary.diproses}</strong> tiket
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/faskes"
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-sigap-bg/70 px-3 py-2.5 transition hover:border-sigap-teal/40 hover:bg-sigap-mint/30 dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    <span className="flex items-center gap-2 font-semibold text-sigap-navy dark:text-slate-200">
                      <MapPin className="h-4 w-4 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
                      Faskes nonaktif tercatat: <strong>{faskesCounts.nonaktif}</strong> lokasi
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/pengumuman"
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-sigap-bg/70 px-3 py-2.5 transition hover:border-sigap-teal/40 hover:bg-sigap-mint/30 dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    <span className="flex items-center gap-2 font-semibold text-sigap-navy dark:text-slate-200">
                      <Megaphone className="h-4 w-4 text-[#1C5D99] dark:text-sky-400" aria-hidden="true" />
                      Draf pengumuman belum terbit: <strong>{pengumumanStats.draf}</strong> item
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
                  </Link>
                </li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
