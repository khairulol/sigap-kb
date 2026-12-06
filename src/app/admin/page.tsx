import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, BarChart3, CheckCircle2, Clock, FileSpreadsheet, FileText, Inbox, Layers, MapPin, Send } from "lucide-react";
import { getAdminSession } from "@/lib/admin-auth";
import { getAdminPpidSummary } from "@/lib/admin-data";
import { getAdminFaskesSummaryCounts } from "@/lib/admin-faskes";
import { getRingkasanPendampingan } from "@/lib/db";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dasbor Admin",
  description: "Ringkasan pengelolaan permohonan PPID, data pendampingan keluarga, dan faskes KB SIGAP KB.",
};

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const ppidSummary = getAdminPpidSummary();
  const pendampingan = getRingkasanPendampingan();
  const faskesCounts = getAdminFaskesSummaryCounts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <AdminNav username={session.username} />

      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Ringkasan Panel Admin
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Pantau jumlah permohonan PPID per tahap status dan kelola data pendampingan keluarga.
          Setiap perubahan langsung tercermin di halaman warga.
        </p>
      </div>

      {/* Ringkasan Permohonan PPID per Status */}
      <section aria-labelledby="ringkasan-ppid-heading" className="mt-7">
        <h2 id="ringkasan-ppid-heading" className="text-base font-bold text-slate-900 dark:text-white">
          Jumlah Permohonan PPID per Status (Total: {ppidSummary.total})
        </h2>

        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span className="text-sm font-semibold">Diterima</span>
              <Inbox className="h-5 w-5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            </div>
            <p className="mt-2.5 text-3xl font-extrabold text-slate-900 dark:text-white">
              {ppidSummary.diterima}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Menunggu verifikasi</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span className="text-sm font-semibold">Diverifikasi</span>
              <CheckCircle2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            </div>
            <p className="mt-2.5 text-3xl font-extrabold text-slate-900 dark:text-white">
              {ppidSummary.diverifikasi}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Siap diproses unit</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span className="text-sm font-semibold">Diproses</span>
              <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            </div>
            <p className="mt-2.5 text-3xl font-extrabold text-slate-900 dark:text-white">
              {ppidSummary.diproses}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Sedang disiapkan</p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-xs dark:border-emerald-900 dark:bg-emerald-950/30">
            <div className="flex items-center justify-between text-emerald-900 dark:text-emerald-300">
              <span className="text-sm font-semibold">Dikirim</span>
              <Send className="h-5 w-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            </div>
            <p className="mt-2.5 text-3xl font-extrabold text-emerald-950 dark:text-emerald-100">
              {ppidSummary.dikirim}
            </p>
            <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-300">Selesai ditindaklanjuti</p>
          </div>
        </div>
      </section>

      {/* Dua Menu Pengelolaan Utama */}
      <section aria-labelledby="menu-pengelolaan-heading" className="mt-8">
        <h2 id="menu-pengelolaan-heading" className="text-base font-bold text-slate-900 dark:text-white">
          Menu Pengelolaan
        </h2>

        <div className="mt-3 grid gap-5 md:grid-cols-2">
          <Link
            href="/admin/ppid"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-600"
          >
            <div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300">
                <FileText className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                Kelola Permohonan PPID
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Cari nomor tiket, saring berdasarkan status, lihat detail pemohon (data contoh), dan
                perbarui tahapan status beserta catatan riwayatnya.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400">
              Buka Kelola PPID
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/admin/pendampingan"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-600"
          >
            <div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                <BarChart3 className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                Perbarui Data Pendampingan
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Ubah angka sasaran dan sudah didampingi untuk 16 kecamatan &amp; 4 kelompok sasaran.
                Saat ini rata-rata capaian kota{" "}
                <strong>{pendampingan.rataRataCapaian.toLocaleString("id-ID")}%</strong> (
                {pendampingan.kecamatanDiBawah70} kecamatan &lt; 70%).
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400">
              Buka Data Pendampingan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/admin/faskes"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-600"
          >
            <div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <MapPin className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                Kelola Faskes KB
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Tambah, ubah, atau nonaktifkan fasilitas kesehatan KB beserta 14 perlengkapannya.
                Saat ini <strong>{faskesCounts.aktif}</strong> aktif dan{" "}
                <strong>{faskesCounts.nonaktif}</strong> nonaktif.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400">
              Buka Kelola Faskes
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/admin/kesenjangan"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-600"
          >
            <div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                <Layers className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                Analisis Kesenjangan Layanan
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Bandingkan ketersediaan alat layanan KB tercatat per 16 kecamatan bersama capaian
                pendampingan gabungan 4 kelompok, dilengkapi filter, pengurutan, dan ekspor CSV.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400">
              Buka Analisis Kesenjangan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/admin/rekap"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-600"
          >
            <div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                <FileSpreadsheet className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                Rekap &amp; Ekspor Data
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Lihat rekap permohonan PPID per status dan per bulan, serta unduh CSV daftar PPID
                (tanpa kolom data pribadi terstruktur) dan daftar faskes KB.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400">
              Buka Rekap &amp; Ekspor
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
