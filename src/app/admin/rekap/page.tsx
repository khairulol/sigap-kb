import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AlertTriangle, Download, FileSpreadsheet, FileText, MapPin } from "lucide-react";
import { getAdminSession } from "@/lib/admin-auth";
import { computePpidRekap, getAdminPpidForRekap } from "@/lib/admin-rekap";
import { getAdminFaskesSummaryCounts } from "@/lib/admin-faskes";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Rekap & Ekspor Data",
  description:
    "Rekapitulasi permohonan PPID per status dan per bulan serta ekspor CSV aman untuk PPID dan Faskes KB.",
};

export default async function AdminRekapPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/rekap");
  }

  const ppidItems = getAdminPpidForRekap();
  const rekap = computePpidRekap(ppidItems);
  const faskesCounts = getAdminFaskesSummaryCounts();

  return (
    <AdminShell username={session.username}>
      <div>
        <span className="inline-flex rounded-full bg-sigap-blue px-3 py-0.5 text-xs font-bold text-[#1C5D99] dark:bg-sky-950/70 dark:text-sky-300">
          Pelaporan &amp; Ekspor Data
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-sigap-navy sm:text-3xl dark:text-white">
          Rekapitulasi &amp; Ekspor Data Admin
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Lihat ringkasan jumlah permohonan PPID berdasarkan status dan bulan, serta unduh berkas
          CSV (UTF-8 dengan BOM, dilindungi dari CSV injection).
        </p>
      </div>

      {/* Panel Unduh CSV */}
      <section
        aria-labelledby="panel-unduh-heading"
        className="mt-6 grid gap-5 md:grid-cols-2"
      >
        {/* Kartu Ekspor CSV Permohonan PPID */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="panel-unduh-heading" className="text-base font-bold text-slate-900 dark:text-white">
                  Ekspor CSV Daftar Permohonan PPID
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Total {rekap.total} permohonan tercatat
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
              Berisi nomor tiket, kategori pemohon, status, tanggal dibuat, tanggal tiap tahap, dan
              rincian informasi — <strong>tanpa kolom data pribadi terstruktur</strong> (nama,
              email, nomor HP, alamat, dan NIK tidak disertakan).
            </p>

            <div
              role="note"
              className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950 dark:border-amber-700/80 dark:bg-amber-950/40 dark:text-amber-100"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400"
                aria-hidden="true"
              />
              <p>
                Kolom rincian informasi berisi teks bebas dari pemohon dan dapat memuat data
                pribadi. Perlakukan berkas ini dengan hati-hati.
              </p>
            </div>
          </div>

          <div className="mt-4">
            <a
              href="/api/admin/rekap?jenis=ppid"
              download
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Unduh CSV Permohonan PPID
            </a>
          </div>
        </div>

        {/* Kartu Ekspor CSV Daftar Faskes KB */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Ekspor CSV Daftar Faskes KB
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {faskesCounts.aktif} aktif · {faskesCounts.nonaktif} nonaktif (total{" "}
                  {faskesCounts.total})
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
              Berisi data umum faskes, kolom status (Aktif/Nonaktif), koordinat, 4 label layanan
              (Vasektomi, Tubektomi, IUD, Implan), serta seluruh <strong>14 kolom jumlah alat</strong>{" "}
              dalam format numerik.
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <a
              href="/api/admin/rekap?jenis=faskes&status=aktif"
              download
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Unduh CSV Faskes Aktif ({faskesCounts.aktif})
            </a>
            <a
              href="/api/admin/rekap?jenis=faskes&status=semua"
              download
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              Semua + Status ({faskesCounts.total})
            </a>
          </div>
        </div>
      </section>

      {/* Tabel 1: Rekap Permohonan PPID per Status (Tabel + Teks + Batang Proporsi) */}
      <section aria-labelledby="rekap-status-heading" className="mt-8">
        <h2 id="rekap-status-heading" className="text-lg font-bold text-slate-900 dark:text-white">
          Rekap Permohonan PPID per Status (Total: {rekap.total})
        </h2>

        <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 uppercase dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                <tr>
                  <th scope="col" className="px-4 py-3.5">Tahap Status</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Jumlah</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Proporsi</th>
                  <th scope="col" className="px-4 py-3.5">Visualisasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {rekap.perStatus.map((row) => (
                  <tr key={row.status}>
                    <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-white">
                      {row.label}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold tabular-nums text-slate-900 dark:text-white">
                      {row.jumlah}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-slate-700 dark:text-slate-300">
                      {row.persentase.toLocaleString("id-ID", {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 1,
                      })}
                      %
                    </td>
                    <td className="px-4 py-3.5">
                      <div
                        role="progressbar"
                        aria-label={`Proporsi status ${row.label}`}
                        aria-valuenow={row.persentase}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="h-3 w-full max-w-[220px] overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
                      >
                        <div
                          className="h-full rounded-full bg-teal-600 dark:bg-teal-400"
                          style={{ width: `${Math.min(100, Math.max(0, row.persentase))}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-slate-200 bg-slate-50 font-bold dark:border-slate-800 dark:bg-slate-950/60">
                <tr>
                  <td className="px-4 py-3 text-slate-900 dark:text-white">Total Permohonan</td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-900 dark:text-white">
                    {rekap.total}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-900 dark:text-white">
                    {rekap.total > 0 ? "100,0%" : "0,0%"}
                  </td>
                  <td className="px-4 py-3 text-xs font-normal text-slate-600 dark:text-slate-400">
                    Seluruh status gabungan
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>

      {/* Tabel 2: Rekap Permohonan PPID per Bulan */}
      <section aria-labelledby="rekap-bulan-heading" className="mt-8">
        <h2 id="rekap-bulan-heading" className="text-lg font-bold text-slate-900 dark:text-white">
          Rekap Permohonan PPID per Bulan
        </h2>

        <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 uppercase dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                <tr>
                  <th scope="col" className="px-4 py-3.5">Bulan</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Diterima</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Diverifikasi</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Diproses</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Dikirim</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {rekap.perBulan.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-sm text-slate-600 dark:text-slate-400"
                    >
                      Belum ada permohonan PPID yang tercatat.
                    </td>
                  </tr>
                ) : (
                  rekap.perBulan.map((row) => (
                    <tr key={row.bulanKey}>
                      <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-white">
                        {row.labelBulan}
                      </td>
                      <td className="px-4 py-3.5 text-right tabular-nums text-slate-700 dark:text-slate-300">
                        {row.diterima}
                      </td>
                      <td className="px-4 py-3.5 text-right tabular-nums text-slate-700 dark:text-slate-300">
                        {row.diverifikasi}
                      </td>
                      <td className="px-4 py-3.5 text-right tabular-nums text-slate-700 dark:text-slate-300">
                        {row.diproses}
                      </td>
                      <td className="px-4 py-3.5 text-right tabular-nums text-slate-700 dark:text-slate-300">
                        {row.dikirim}
                      </td>
                      <td className="px-4 py-3.5 text-right font-extrabold tabular-nums text-teal-800 dark:text-teal-300">
                        {row.total}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </AdminShell>
  );
}
