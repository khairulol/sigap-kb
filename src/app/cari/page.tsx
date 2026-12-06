import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  HelpCircle,
  MapPin,
  Megaphone,
  Search,
  Sparkles,
} from "lucide-react";
import { runGlobalSearch } from "@/lib/search";
import { SARAN_PENCARIAN_GLOBAL } from "@/lib/search-catalog";
import {
  formatTanggalIndonesia,
  getLabelKategoriPengumuman,
} from "@/lib/pengumuman-validation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pencarian Layanan Global",
  description:
    "Cari layanan, halaman, FAQ KB, dan data pendampingan 16 kecamatan di portal SIGAP KB.",
};

interface CariPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function CariPage({ searchParams }: CariPageProps) {
  const params = await searchParams;
  const rawQuery = typeof params.q === "string" ? params.q : "";
  const hasil = runGlobalSearch(rawQuery);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Pencarian Layanan Global
        </h1>
        <p className="mt-2 text-sm text-slate-700 sm:text-base dark:text-slate-300">
          Cari halaman layanan, pertanyaan umum KB, atau data pendampingan kecamatan di Kota
          Semarang.
        </p>
      </div>

      {/* Formulir Pencarian */}
      <form
        action="/cari"
        method="GET"
        role="search"
        aria-label="Pencarian lengkap SIGAP KB"
        className="mt-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:p-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <label htmlFor="cari-page-input" className="sr-only">
          Kata kunci pencarian
        </label>
        <input
          id="cari-page-input"
          name="q"
          type="search"
          defaultValue={hasil.query}
          maxLength={100}
          placeholder="Ketik kata kunci, misalnya: vasektomi, gratis, PPID, Genuk, CSV..."
          className="h-11 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 text-sm text-slate-900 placeholder:text-slate-500 focus:border-teal-600 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400"
        />
        <button
          type="submit"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          Cari Sekarang
        </button>
      </form>

      {/* Ringkasan Hasil */}
      {hasil.query && (
        <p className="mt-4 text-sm text-slate-700 dark:text-slate-300">
          Ditemukan <strong>{hasil.totalHasil}</strong> hasil untuk{" "}
          <strong className="text-slate-900 dark:text-white">&ldquo;{hasil.query}&rdquo;</strong>.
        </p>
      )}

      {/* Keadaan Kosong + Saran Kata Kunci */}
      {hasil.query && hasil.totalHasil === 0 ? (
        <section
          role="status"
          className="mt-6 rounded-2xl border border-amber-300 bg-amber-50/70 p-6 text-center dark:border-amber-800 dark:bg-amber-950/30"
        >
          <Sparkles
            className="mx-auto h-7 w-7 text-amber-700 dark:text-amber-400"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
            Tidak ada hasil untuk &ldquo;{hasil.query}&rdquo;
          </h2>
          <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
            Coba kata kunci yang lebih singkat atau pilih salah satu saran pencarian berikut:
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {SARAN_PENCARIAN_GLOBAL.map((kata) => (
              <Link
                key={kata}
                href={`/cari?q=${encodeURIComponent(kata)}`}
                className="inline-flex h-9 items-center rounded-lg border border-amber-400 bg-white px-3 text-xs font-semibold text-amber-950 transition hover:bg-amber-100 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-200 dark:hover:bg-amber-950"
              >
                {kata}
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <div className="mt-6 space-y-8">
          {/* 1. Layanan & Halaman */}
          {hasil.layanan.length > 0 && (
            <section aria-labelledby="hasil-layanan-heading">
              <h2
                id="hasil-layanan-heading"
                className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white"
              >
                <Compass className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                Layanan &amp; Halaman ({hasil.layanan.length})
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {hasil.layanan.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-600"
                  >
                    <div>
                      <span className="text-[11px] font-bold tracking-wide text-teal-800 uppercase dark:text-teal-400">
                        {item.kategori}
                      </span>
                      <h3 className="mt-1 text-sm font-bold text-slate-900 group-hover:text-teal-700 sm:text-base dark:text-white dark:group-hover:text-teal-300">
                        {item.judul}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                        {item.deskripsi}
                      </p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400">
                      Buka halaman
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* 2. FAQ Layanan KB */}
          {hasil.faq.length > 0 && (
            <section aria-labelledby="hasil-faq-heading">
              <h2
                id="hasil-faq-heading"
                className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white"
              >
                <HelpCircle className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                FAQ Layanan KB ({hasil.faq.length})
              </h2>
              <div className="mt-3 space-y-3">
                {hasil.faq.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <span className="text-[11px] font-bold tracking-wide text-teal-800 uppercase dark:text-teal-400">
                      {item.kategori}
                    </span>
                    <h3 className="mt-1 text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                      {item.pertanyaan}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
                      {item.jawaban}
                    </p>
                    <Link
                      href="/layanan-kb"
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
                    >
                      Lihat semua FAQ Layanan KB
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 2. Pengumuman & Agenda Terbit */}
          {hasil.pengumuman.length > 0 && (
            <section aria-labelledby="hasil-pengumuman-heading">
              <h2
                id="hasil-pengumuman-heading"
                className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white"
              >
                <Megaphone className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                Pengumuman &amp; Agenda ({hasil.pengumuman.length})
              </h2>
              <div className="mt-3 space-y-3">
                {hasil.pengumuman.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                      <span className="text-teal-800 uppercase dark:text-teal-400">
                        {getLabelKategoriPengumuman(item.kategori)}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        · {formatTanggalIndonesia(item.tanggalKegiatan ?? item.tanggalTerbit)}
                      </span>
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                      <Link
                        href={`/pengumuman/${item.slug}`}
                        className="hover:text-teal-700 hover:underline dark:hover:text-teal-300"
                      >
                        {item.judul}
                      </Link>
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
                      {item.ringkasan}
                    </p>
                    <Link
                      href={`/pengumuman/${item.slug}`}
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
                    >
                      Baca pengumuman
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 3. Kecamatan Pendampingan */}
          {hasil.kecamatan.length > 0 && (
            <section aria-labelledby="hasil-kecamatan-heading">
              <h2
                id="hasil-kecamatan-heading"
                className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white"
              >
                <MapPin className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                Data Pendampingan Kecamatan ({hasil.kecamatan.length})
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {hasil.kecamatan.map((item) => (
                  <Link
                    key={item.kecamatan}
                    href="/pendampingan?urut=nama"
                    className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-600"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                        Kecamatan {item.kecamatan}
                      </h3>
                      {item.diBawahTarget && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-950 dark:bg-amber-900/70 dark:text-amber-100">
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                          &lt; 70%
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-700 sm:text-sm dark:text-slate-300">
                      Total gabungan 4 sasaran: <strong>{item.totalDidampingi.toLocaleString("id-ID")}</strong> dari{" "}
                      <strong>{item.totalSasaran.toLocaleString("id-ID")}</strong> ({item.capaian.toLocaleString("id-ID")}%)
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Periode {item.periode} · Klik untuk lihat rincian per kelompok sasaran
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
