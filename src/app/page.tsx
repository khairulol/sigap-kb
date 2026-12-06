import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  FileSearch,
  FileText,
  HelpCircle,
  MapPin,
  Pin,
  Stethoscope,
  Users,
} from "lucide-react";
import { getRingkasanPendampingan } from "@/lib/db";
import { getPengumumanBeranda } from "@/lib/pengumuman";
import {
  formatTanggalIndonesia,
  getLabelKategoriPengumuman,
} from "@/lib/pengumuman-validation";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const ringkasan = getRingkasanPendampingan();
  const pengumumanTerbaru = getPengumumanBeranda(3);

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-teal-50/80 to-white py-12 sm:py-16 dark:border-slate-800 dark:from-teal-950/40 dark:to-slate-950">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-3xl">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
              Layanan Keluarga &amp; KB Kota Semarang dalam Satu Pintu
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg dark:text-slate-300">
              <strong>SIGAP KB</strong> (Sistem Informasi Geografis dan Pelayanan KB) memudahkan
              warga memantau capaian pendampingan keluarga di 16 kecamatan, menemukan lokasi layanan
              di peta faskes KB, mengajukan dan melacak permohonan informasi publik (PPID), serta
              mencari panduan layanan KB dan syarat MOP/MOW dengan bahasa yang sederhana.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/pendampingan"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
              >
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
                Lihat Dasbor Pendampingan
              </Link>
              <Link
                href="/ppid"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Ajukan Permohonan PPID
              </Link>
              <Link
                href="/layanan-kb/cek-syarat"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <Stethoscope className="h-4 w-4" aria-hidden="true" />
                Cek Syarat MOP/MOW
              </Link>
              <Link
                href="/faskes"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                Cari Faskes KB
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Ringkasan Cepat Data Pendampingan dari SQLite */}
      <section aria-labelledby="ringkasan-heading" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="ringkasan-heading" className="text-xl font-bold text-slate-900 dark:text-white">
              Ringkasan Pendampingan Keluarga
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Periode data: <strong>{ringkasan.periode}</strong> · Mencakup {ringkasan.totalKecamatan} kecamatan di Kota Semarang.
            </p>
          </div>
          <Link
            href="/pendampingan"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
          >
            Buka rincian per kecamatan
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span className="text-sm font-medium">Total Sasaran</span>
              <Users className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
              {ringkasan.totalSasaran.toLocaleString("id-ID")}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Gabungan 4 kelompok sasaran TPK
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span className="text-sm font-medium">Sudah Didampingi</span>
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
              {ringkasan.totalDidampingi.toLocaleString("id-ID")}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Keluarga yang sudah menerima pendampingan
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span className="text-sm font-medium">Rata-rata Capaian</span>
              <BarChart3 className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
              {ringkasan.rataRataCapaian.toLocaleString("id-ID")}%
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Target minimal capaian: 70%
            </p>
          </div>

          <div className="rounded-xl border border-amber-300 bg-amber-50/80 p-5 shadow-xs dark:border-amber-800 dark:bg-amber-950/40">
            <div className="flex items-center justify-between text-amber-900 dark:text-amber-300">
              <span className="text-sm font-medium">Perlu Perhatian (&lt; 70%)</span>
              <AlertTriangle className="h-5 w-5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-bold text-amber-950 dark:text-amber-200">
              {ringkasan.kecamatanDiBawah70} Kecamatan
            </p>
            <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">
              Dari total {ringkasan.totalKecamatan} kecamatan di Kota Semarang
            </p>
          </div>
        </div>
      </section>

      {/* Tiga Layanan Inti */}
      <section aria-labelledby="layanan-heading" className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
        <h2 id="layanan-heading" className="text-xl font-bold text-slate-900 dark:text-white">
          Tiga Layanan Utama SIGAP KB
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Pilih layanan yang Anda butuhkan di bawah ini.
        </p>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {/* F1 */}
          <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-teal-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-700">
            <div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                <BarChart3 className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                Dasbor Pendampingan Keluarga
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Pantau capaian Tim Pendamping Keluarga (TPK) di 16 kecamatan untuk calon pengantin,
                ibu hamil, ibu pasca salin, dan anak di bawah 2 tahun. Tersedia filter, pengurutan,
                penanda &lt; 70%, dan unduh CSV.
              </p>
            </div>
            <div className="mt-5">
              <Link
                href="/pendampingan"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
              >
                Buka Dasbor Pendampingan
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* F2 */}
          <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-teal-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-700">
            <div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300">
                <FileText className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                Permohonan Informasi Publik (PPID)
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Ajukan permintaan data atau informasi layanan secara daring tanpa perlu datang ke
                kantor. Dapatkan nomor tiket dan pantau progresnya dari Diterima hingga Dikirim.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-4">
              <Link
                href="/ppid"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
              >
                Ajukan Permohonan
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/ppid/lacak"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              >
                <FileSearch className="h-4 w-4" aria-hidden="true" />
                Lacak Tiket
              </Link>
            </div>
          </article>

          {/* F3 */}
          <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-teal-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-700">
            <div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <HelpCircle className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                FAQ Layanan KB &amp; Cek Syarat MOP/MOW
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Temukan jawaban singkat mengenai metode kontrasepsi, biaya BPJS, hingga cek
                kelayakan awal vasektomi (MOP) dan tubektomi (MOW) secara mandiri.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-4">
              <Link
                href="/layanan-kb"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
              >
                Cari FAQ KB
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/layanan-kb/cek-syarat"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              >
                <Stethoscope className="h-4 w-4" aria-hidden="true" />
                Cek Syarat MOP/MOW
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* Pengumuman dan Agenda Terbaru */}
      <section aria-labelledby="pengumuman-beranda-heading" className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="pengumuman-beranda-heading"
              className="text-xl font-bold text-slate-900 dark:text-white"
            >
              Pengumuman dan Agenda Terbaru
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Informasi layanan dan jadwal kegiatan terkini untuk warga Kota Semarang.
            </p>
          </div>
          <Link
            href="/pengumuman"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
          >
            Lihat semua pengumuman
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {pengumumanTerbaru.length === 0 ? (
          <div className="mt-5 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            Belum ada pengumuman atau agenda yang diterbitkan.
          </div>
        ) : (
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {pengumumanTerbaru.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-teal-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-600"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {item.disematkan && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal-700 px-2 py-0.5 font-semibold text-white dark:bg-teal-600">
                        <Pin className="h-3 w-3" aria-hidden="true" />
                        Disematkan
                      </span>
                    )}
                    <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 font-semibold text-teal-900 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200">
                      {getLabelKategoriPengumuman(item.kategori)}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold leading-snug text-slate-900 dark:text-white">
                    <Link
                      href={`/pengumuman/${item.slug}`}
                      className="hover:text-teal-700 hover:underline dark:hover:text-teal-300"
                    >
                      {item.judul}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.ringkasan}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatTanggalIndonesia(item.tanggalKegiatan ?? item.tanggalTerbit)}
                  </span>
                  <Link
                    href={`/pengumuman/${item.slug}`}
                    className="font-semibold text-teal-700 hover:underline dark:text-teal-400"
                  >
                    Detail
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
