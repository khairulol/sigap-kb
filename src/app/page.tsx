import Image from "next/image";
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
import { getHeroSlides } from "@/lib/hero-slides";
import { getPengumumanBeranda } from "@/lib/pengumuman";
import {
  formatTanggalIndonesia,
  getLabelKategoriPengumuman,
} from "@/lib/pengumuman-validation";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { AnimatedStatNumber } from "@/components/home/AnimatedStatNumber";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const ringkasan = getRingkasanPendampingan();
  const pengumumanTerbaru = getPengumumanBeranda(3);
  const heroSlides = getHeroSlides();

  const capaianPercentClamped = Math.min(100, Math.max(0, ringkasan.rataRataCapaian));

  return (
    <div className="overflow-x-clip">
      {/* Hero Section: 2 Kolom (Tagline & Deskripsi di Kiri, Carousel Foto Otomatis di Kanan) */}
      <section className="relative border-b border-slate-200/85 bg-gradient-to-br from-sigap-mint/65 via-white to-sigap-blue/50 py-10 sm:py-14 lg:py-16 dark:border-slate-800/90 dark:from-[#0C2627] dark:via-[#0E1924] dark:to-[#0B131B]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Kolom Kiri: Tagline & Deskripsi SIGAP KB */}
            <div className="min-w-0 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-sigap-teal/20 bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-sigap-teal shadow-2xs dark:border-teal-800/80 dark:bg-teal-950/70 dark:text-teal-300">
                <span
                  className="h-2 w-2 rounded-full bg-sigap-teal dark:bg-teal-400"
                  aria-hidden="true"
                />
                Portal Layanan Publik · Disdalduk KB Kota Semarang
              </div>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-sigap-navy sm:text-4xl lg:text-[2.75rem] lg:leading-[1.14] dark:text-white">
                Layanan Keluarga &amp; KB Kota Semarang dalam Satu Pintu
              </h1>

              <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-[1.0625rem] dark:text-slate-300">
                <strong className="font-semibold text-sigap-navy dark:text-white">SIGAP KB</strong>{" "}
                (Sistem Informasi Geografis dan Pelayanan KB) memudahkan warga memantau capaian
                pendampingan keluarga di 16 kecamatan, menemukan lokasi layanan di peta faskes KB,
                mengajukan dan melacak permohonan informasi publik (PPID), serta mencari panduan
                layanan KB dan syarat MOP/MOW dengan bahasa yang sederhana.
              </p>

              {/* Sorotan Ringkas Portal */}
              <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-semibold text-sigap-navy/80 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-sigap-mint/75 px-3 py-1.5 text-sigap-teal dark:bg-teal-950/60 dark:text-teal-300">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  16 Kecamatan Terpantau
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-sigap-blue px-3 py-1.5 text-sigap-navy dark:bg-sky-950/50 dark:text-sky-200">
                  <MapPin className="h-3.5 w-3.5 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
                  104 Faskes KB Semarang
                </span>
              </div>
            </div>

            {/* Kolom Kanan: Galeri Foto Kegiatan Otomatis */}
            <div className="min-w-0 lg:col-span-6">
              <HeroCarousel slides={heroSlides} autoPlayIntervalMs={4500} />
            </div>
          </div>
        </div>
      </section>

      {/* Ringkasan Cepat Data Pendampingan dari SQLite */}
      <section aria-labelledby="ringkasan-heading" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold tracking-wider text-sigap-teal uppercase dark:text-teal-400">
              Data Terpadu SQLite · {ringkasan.periode}
            </span>
            <h2
              id="ringkasan-heading"
              className="mt-1 text-2xl font-extrabold tracking-tight text-sigap-navy dark:text-white"
            >
              Ringkasan Pendampingan Keluarga
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Mencakup <strong>{ringkasan.totalKecamatan} kecamatan</strong> di Kota Semarang untuk
              4 kelompok sasaran Tim Pendamping Keluarga.
            </p>
          </div>
          <Link
            href="/pendampingan"
            className="sigap-btn-secondary h-10 px-4 text-xs sm:text-sm"
          >
            Buka rincian per kecamatan
            <ArrowRight className="h-4 w-4 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Total Sasaran */}
          <div className="sigap-card-interactive relative overflow-hidden p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Total Sasaran
                </span>
                <p className="mt-2.5 text-3xl font-extrabold tracking-tight text-sigap-navy dark:text-white">
                  <AnimatedStatNumber value={ringkasan.totalSasaran} decimals={0} durationMs={1200} />
                </p>
              </div>
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sigap-mint text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
                <Users className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Gabungan 4 kelompok sasaran TPK
            </p>
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-1 bg-sigap-teal/75 dark:bg-teal-500/70"
            />
          </div>

          {/* Sudah Didampingi */}
          <div className="sigap-card-interactive relative overflow-hidden p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Sudah Didampingi
                </span>
                <p className="mt-2.5 text-3xl font-extrabold tracking-tight text-sigap-navy dark:text-white">
                  <AnimatedStatNumber
                    value={ringkasan.totalDidampingi}
                    decimals={0}
                    durationMs={1300}
                  />
                </p>
              </div>
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sigap-mint text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Keluarga yang sudah menerima pendampingan
            </p>
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-1 bg-emerald-600/75 dark:bg-emerald-500/70"
            />
          </div>

          {/* Rata-rata Capaian */}
          <div className="sigap-card-interactive relative overflow-hidden p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Rata-rata Capaian
                </span>
                <p className="mt-2.5 text-3xl font-extrabold tracking-tight text-sigap-teal dark:text-teal-300">
                  <AnimatedStatNumber
                    value={ringkasan.rataRataCapaian}
                    suffix="%"
                    durationMs={1350}
                  />
                </p>
              </div>
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sigap-blue text-sigap-navy dark:bg-sky-950/70 dark:text-sky-300">
                <BarChart3 className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-3">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-sigap-teal dark:bg-teal-400"
                  style={{ width: `${capaianPercentClamped}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                Target minimal capaian: <strong>70%</strong>
              </p>
            </div>
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-1 bg-sky-600/65 dark:bg-sky-500/70"
            />
          </div>

          {/* Perlu Perhatian (< 70%) */}
          <div className="relative overflow-hidden rounded-2xl border border-amber-300/90 bg-sigap-amber/80 p-5 shadow-[0_1px_2px_rgba(23,43,58,0.04),0_8px_24px_-14px_rgba(180,83,9,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400 motion-reduce:hover:translate-y-0 dark:border-amber-800/80 dark:bg-amber-950/35">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold tracking-wide text-amber-900 uppercase dark:text-amber-300">
                  Perlu Perhatian (&lt; 70%)
                </span>
                <p className="mt-2.5 text-3xl font-extrabold tracking-tight text-amber-950 dark:text-amber-100">
                  <AnimatedStatNumber
                    value={ringkasan.kecamatanDiBawah70}
                    decimals={0}
                    suffix=" Kecamatan"
                    durationMs={1100}
                  />
                </p>
              </div>
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-200/80 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-amber-900/90 dark:text-amber-300">
              Dari total {ringkasan.totalKecamatan} kecamatan di Kota Semarang
            </p>
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-1 bg-amber-500 dark:bg-amber-500/80"
            />
          </div>
        </div>
      </section>

      {/* Layanan Utama SIGAP KB */}
      <section
        aria-labelledby="layanan-heading"
        className="border-y border-slate-200/80 bg-white py-12 dark:border-slate-800/90 dark:bg-[#0E1822]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold tracking-wider text-sigap-teal uppercase dark:text-teal-400">
              Akses Layanan Masyarakat
            </span>
            <h2
              id="layanan-heading"
              className="mt-1 text-2xl font-extrabold tracking-tight text-sigap-navy dark:text-white"
            >
              Layanan Utama SIGAP KB
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Akses cepat layanan publik kependudukan dan keluarga berencana Kota Semarang.
            </p>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {/* F1 */}
            <article className="sigap-card-interactive flex flex-col justify-between p-6">
              <div>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-sigap-mint text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
                  <BarChart3 className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold text-sigap-navy dark:text-white">
                  Dasbor Pendampingan Keluarga
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Pantau capaian Tim Pendamping Keluarga (TPK) di 16 kecamatan, filter kelompok
                  sasaran, penanda &lt; 70%, dan unduh CSV.
                </p>
              </div>
              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <Link
                  href="/pendampingan"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-sigap-teal transition hover:text-sigap-teal-dark dark:text-teal-400 dark:hover:text-teal-300"
                >
                  Buka Dasbor
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>

            {/* F2 */}
            <article className="sigap-card-interactive flex flex-col justify-between p-6">
              <div>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-sigap-blue text-sigap-navy dark:bg-sky-950/70 dark:text-sky-300">
                  <FileText className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold text-sigap-navy dark:text-white">
                  Permohonan Informasi (PPID)
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Ajukan permintaan data atau informasi layanan secara daring dan pantau progres
                  tiket dari Diterima hingga Dikirim.
                </p>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <Link
                  href="/ppid"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-sigap-teal transition hover:text-sigap-teal-dark dark:text-teal-400 dark:hover:text-teal-300"
                >
                  Ajukan
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/ppid/lacak"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 transition hover:text-sigap-navy dark:text-slate-300 dark:hover:text-white"
                >
                  <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
                  Lacak Tiket
                </Link>
              </div>
            </article>

            {/* F3 */}
            <article className="sigap-card-interactive flex flex-col justify-between p-6">
              <div>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-sigap-mint text-sigap-teal dark:bg-emerald-950/70 dark:text-emerald-300">
                  <HelpCircle className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold text-sigap-navy dark:text-white">
                  FAQ KB &amp; Cek Syarat MOP/MOW
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Panduan metode kontrasepsi, layanan KB gratis, hingga pengecekan syarat awal
                  vasektomi (MOP) dan tubektomi (MOW).
                </p>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <Link
                  href="/layanan-kb"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-sigap-teal transition hover:text-sigap-teal-dark dark:text-teal-400 dark:hover:text-teal-300"
                >
                  FAQ KB
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/layanan-kb/cek-syarat"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 transition hover:text-sigap-navy dark:text-slate-300 dark:hover:text-white"
                >
                  <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                  Cek Syarat
                </Link>
              </div>
            </article>

            {/* F4 */}
            <article className="sigap-card-interactive flex flex-col justify-between p-6">
              <div>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-sigap-blue text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
                  <MapPin className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold text-sigap-navy dark:text-white">
                  Peta Fasilitas Kesehatan KB
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Temukan lokasi 104 faskes KB di 16 kecamatan lengkap dengan filter layanan IUD,
                  Implan, MOP, MOW, serta jarak terdekat.
                </p>
              </div>
              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <Link
                  href="/faskes"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-sigap-teal transition hover:text-sigap-teal-dark dark:text-teal-400 dark:hover:text-teal-300"
                >
                  Jelajahi Peta Faskes
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Dokumentasi Kegiatan Pelayanan & Informasi Terbaru */}
      <section aria-labelledby="kegiatan-info-heading" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold tracking-wider text-sigap-teal uppercase dark:text-teal-400">
              Sorotan Lapangan &amp; Pengumuman
            </span>
            <h2
              id="kegiatan-info-heading"
              className="mt-1 text-2xl font-extrabold tracking-tight text-sigap-navy dark:text-white"
            >
              Kegiatan Pelayanan &amp; Informasi Terbaru
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Gambaran kegiatan pelayanan KB, pendampingan keluarga, serta agenda terkini bagi warga
              Kota Semarang.
            </p>
          </div>
          <Link
            href="/pengumuman"
            className="sigap-btn-secondary h-10 px-4 text-xs sm:text-sm"
          >
            Lihat semua pengumuman
            <ArrowRight className="h-4 w-4 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
          </Link>
        </div>

        {/* Galeri 3 Pilar Kegiatan Lapangan */}
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {heroSlides.map((slide) => (
            <article
              key={slide.id}
              className="sigap-card-interactive flex flex-col overflow-hidden"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-sigap-mint/40 dark:bg-slate-900">
                {slide.imageSrc && (
                  <Image
                    src={slide.imageSrc}
                    alt={slide.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 360px"
                    className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
                  />
                )}
                <span className="absolute top-3 left-3 rounded-full bg-sigap-navy/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                  {slide.badge}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-base font-bold leading-snug text-sigap-navy dark:text-white">
                  {slide.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {slide.caption}
                </p>
                <p className="mt-auto flex items-center gap-1.5 pt-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
                  {slide.location}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Pengumuman dan Agenda Terbaru dari SQLite */}
        <div className="mt-8">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-sigap-navy dark:text-white">
              Pengumuman &amp; Agenda Terkini
            </h3>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {pengumumanTerbaru.length} informasi terbaru
            </span>
          </div>

          {pengumumanTerbaru.length === 0 ? (
            <div className="sigap-card mt-4 p-6 text-sm text-slate-600 dark:text-slate-400">
              Belum ada pengumuman atau agenda yang diterbitkan.
            </div>
          ) : (
            <div className="mt-4 grid gap-5 md:grid-cols-3">
              {pengumumanTerbaru.map((item) => (
                <article
                  key={item.id}
                  className={`sigap-card-interactive flex flex-col justify-between p-5 ${
                    item.disematkan
                      ? "border-sigap-teal/35 bg-gradient-to-b from-sigap-mint/30 to-white dark:border-teal-800/80 dark:from-teal-950/30 dark:to-[#111C26]"
                      : ""
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {item.disematkan && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sigap-teal px-2.5 py-0.5 font-semibold text-white dark:bg-teal-600">
                          <Pin className="h-3 w-3" aria-hidden="true" />
                          Disematkan
                        </span>
                      )}
                      <span className="rounded-full border border-sigap-teal/20 bg-sigap-mint/70 px-2.5 py-0.5 font-semibold text-sigap-teal dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                        {getLabelKategoriPengumuman(item.kategori)}
                      </span>
                    </div>
                    <h4 className="mt-3 text-base font-bold leading-snug text-sigap-navy dark:text-white">
                      <Link
                        href={`/pengumuman/${item.slug}`}
                        className="transition hover:text-sigap-teal hover:underline dark:hover:text-teal-300"
                      >
                        {item.judul}
                      </Link>
                    </h4>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.ringkasan}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Calendar className="h-3.5 w-3.5 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
                      {formatTanggalIndonesia(item.tanggalKegiatan ?? item.tanggalTerbit)}
                    </span>
                    <Link
                      href={`/pengumuman/${item.slug}`}
                      className="inline-flex items-center gap-1 font-semibold text-sigap-teal hover:underline dark:text-teal-400"
                    >
                      Detail
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
