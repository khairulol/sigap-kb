import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Megaphone,
  Pin,
  Search,
  X,
} from "lucide-react";
import { getPublikPengumumanList } from "@/lib/pengumuman";
import {
  formatTanggalIndonesia,
  getLabelKategoriPengumuman,
  KATEGORI_PENGUMUMAN_LIST,
  parseFilterKategoriPengumuman,
  type KategoriPengumuman,
} from "@/lib/pengumuman-validation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pengumuman & Agenda",
  description:
    "Daftar pengumuman terbaru, agenda kegiatan mendatang, dan informasi layanan KB Kota Semarang.",
};

interface PengumumanPageProps {
  searchParams: Promise<{
    kategori?: string;
    q?: string;
    halaman?: string;
  }>;
}

function getKategoriBadgeStyle(kategori: KategoriPengumuman): string {
  if (kategori === "agenda") {
    return "border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200";
  }
  if (kategori === "layanan") {
    return "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200";
  }
  return "border-teal-200 bg-teal-50 text-teal-900 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200";
}

function buildPageHref(params: {
  kategori: KategoriPengumuman | "semua";
  q: string;
  page?: number;
}): string {
  const sp = new URLSearchParams();
  if (params.kategori !== "semua") sp.set("kategori", params.kategori);
  if (params.q) sp.set("q", params.q);
  if (params.page && params.page > 1) sp.set("halaman", String(params.page));
  const qs = sp.toString();
  return qs ? `/pengumuman?${qs}` : "/pengumuman";
}

function getAgendaDateParts(isoDate: string): { day: string; monthShort: string } {
  const [y, m, d] = isoDate.slice(0, 10).split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = String(d).padStart(2, "0");
  const monthShort = new Intl.DateTimeFormat("id-ID", {
    month: "short",
    timeZone: "UTC",
  }).format(dt);
  return { day, monthShort };
}

export default async function PengumumanPage({ searchParams }: PengumumanPageProps) {
  const sp = await searchParams;
  const kategoriAktif = parseFilterKategoriPengumuman(sp.kategori);
  const query = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const rawPage = typeof sp.halaman === "string" ? Number.parseInt(sp.halaman, 10) : 1;
  const pageNum = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const data = getPublikPengumumanList({
    kategori: kategoriAktif,
    q: query,
    page: pageNum,
    pageSize: 6,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header Halaman */}
      <div className="max-w-3xl">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Pengumuman &amp; Agenda
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
          Ikuti pengumuman terbaru, agenda kegiatan mendatang, dan informasi layanan KB untuk warga
          Kota Semarang.
        </p>
      </div>

      {/* Filter Kategori + Pencarian */}
      <section
        aria-label="Penyaring pengumuman dan agenda"
        className="mt-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-slate-900"
      >
        <div
          role="group"
          aria-label="Filter kategori"
          className="flex flex-wrap items-center gap-2"
        >
          <Link
            href={buildPageHref({ kategori: "semua", q: query })}
            aria-current={kategoriAktif === "semua" ? "true" : undefined}
            className={`inline-flex h-10 items-center rounded-lg px-3.5 text-sm font-semibold transition ${
              kategoriAktif === "semua"
                ? "bg-teal-700 text-white dark:bg-teal-600"
                : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
            }`}
          >
            Semua
          </Link>
          {KATEGORI_PENGUMUMAN_LIST.map((kat) => {
            const aktif = kategoriAktif === kat.id;
            return (
              <Link
                key={kat.id}
                href={buildPageHref({ kategori: kat.id, q: query })}
                aria-current={aktif ? "true" : undefined}
                className={`inline-flex h-10 items-center rounded-lg px-3.5 text-sm font-semibold transition ${
                  aktif
                    ? "bg-teal-700 text-white dark:bg-teal-600"
                    : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                {kat.label}
              </Link>
            );
          })}
        </div>

        <form
          action="/pengumuman"
          method="GET"
          role="search"
          aria-label="Cari pengumuman dan agenda"
          className="flex w-full gap-2 lg:w-auto lg:min-w-80"
        >
          {kategoriAktif !== "semua" && (
            <input type="hidden" name="kategori" value={kategoriAktif} />
          )}
          <label htmlFor="pengumuman-search" className="sr-only">
            Cari kata kunci pengumuman
          </label>
          <input
            id="pengumuman-search"
            name="q"
            type="search"
            defaultValue={query}
            maxLength={100}
            placeholder="Cari judul atau kata kunci..."
            className="h-10 min-w-0 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-teal-600 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400"
          />
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Cari</span>
          </button>
          {query && (
            <Link
              href={buildPageHref({ kategori: kategoriAktif, q: "" })}
              aria-label="Hapus kata kunci pencarian"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </form>
      </section>

      {/* Tata Letak 2 Kolom di Desktop: Daftar Utama + Agenda Mendatang */}
      <div className="mt-7 grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Daftar Pengumuman */}
        <section aria-labelledby="daftar-pengumuman-heading" className="lg:col-span-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="daftar-pengumuman-heading"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              {kategoriAktif === "semua"
                ? "Daftar Pengumuman & Agenda"
                : `Kategori: ${getLabelKategoriPengumuman(kategoriAktif)}`}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Menampilkan <strong>{data.items.length}</strong> dari <strong>{data.total}</strong>{" "}
              item
              {query ? ` untuk "${query}"` : ""}
            </p>
          </div>

          {data.items.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <Megaphone
                className="mx-auto h-8 w-8 text-slate-400 dark:text-slate-500"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                Belum ada pengumuman yang sesuai.
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Coba ubah kategori atau hapus kata kunci pencarian untuk melihat semua informasi.
              </p>
              {(kategoriAktif !== "semua" || query) && (
                <Link
                  href="/pengumuman"
                  className="mt-4 inline-flex h-10 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Tampilkan semua pengumuman
                </Link>
              )}
            </div>
          ) : (
            <ul className="mt-4 space-y-4">
              {data.items.map((item) => (
                <li key={item.id}>
                  <article
                    className={`rounded-2xl border p-5 shadow-xs transition hover:border-teal-500 dark:hover:border-teal-600 ${
                      item.disematkan
                        ? "border-teal-300 bg-teal-50/40 dark:border-teal-800 dark:bg-teal-950/30"
                        : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {item.disematkan && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-teal-700 px-2.5 py-0.5 font-semibold text-white dark:bg-teal-600">
                          <Pin className="h-3 w-3" aria-hidden="true" />
                          Disematkan
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold ${getKategoriBadgeStyle(item.kategori)}`}
                      >
                        {getLabelKategoriPengumuman(item.kategori)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        Terbit: {formatTanggalIndonesia(item.tanggalTerbit)}
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-bold leading-snug text-slate-900 dark:text-white">
                      <Link
                        href={`/pengumuman/${item.slug}`}
                        className="hover:text-teal-700 hover:underline dark:hover:text-teal-300"
                      >
                        {item.judul}
                      </Link>
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {item.ringkasan}
                    </p>

                    {(item.tanggalKegiatan || item.lokasiKegiatan) && (
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 rounded-xl bg-slate-100/80 px-3 py-2 text-xs text-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
                        {item.tanggalKegiatan && (
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <Calendar className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                            Kegiatan: {formatTanggalIndonesia(item.tanggalKegiatan)}
                          </span>
                        )}
                        {item.lokasiKegiatan && (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                            {item.lokasiKegiatan}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-4">
                      <Link
                        href={`/pengumuman/${item.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
                      >
                        Baca selengkapnya
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          )}

          {/* Penomoran Halaman */}
          {data.totalPages > 1 && (
            <nav
              aria-label="Navigasi halaman pengumuman"
              className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900"
            >
              {data.page > 1 ? (
                <Link
                  href={buildPageHref({
                    kategori: kategoriAktif,
                    q: query,
                    page: data.page - 1,
                  })}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Sebelumnya
                </Link>
              ) : (
                <span className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-600">
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Sebelumnya
                </span>
              )}

              <span className="text-xs font-medium text-slate-700 sm:text-sm dark:text-slate-300">
                Halaman <strong>{data.page}</strong> dari <strong>{data.totalPages}</strong>
              </span>

              {data.page < data.totalPages ? (
                <Link
                  href={buildPageHref({
                    kategori: kategoriAktif,
                    q: query,
                    page: data.page + 1,
                  })}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Berikutnya
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <span className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-600">
                  Berikutnya
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </span>
              )}
            </nav>
          )}
        </section>

        {/* Sidebar: Agenda Mendatang Urut Terdekat */}
        <aside aria-labelledby="agenda-mendatang-heading" className="lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h2
              id="agenda-mendatang-heading"
              className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white"
            >
              <Calendar className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              Agenda Mendatang
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Diurutkan dari jadwal kegiatan yang paling dekat.
            </p>

            {data.agendaMendatang.length === 0 ? (
              <p className="mt-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-400">
                Belum ada agenda mendatang yang terjadwal saat ini.
              </p>
            ) : (
              <ol className="mt-4 space-y-3">
                {data.agendaMendatang.map((agenda) => {
                  const dateParts = agenda.tanggalKegiatan
                    ? getAgendaDateParts(agenda.tanggalKegiatan)
                    : null;
                  return (
                    <li key={agenda.id}>
                      <Link
                        href={`/pengumuman/${agenda.slug}`}
                        className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-teal-500 hover:bg-teal-50/40 dark:border-slate-800 dark:hover:border-teal-600 dark:hover:bg-teal-950/30"
                      >
                        {dateParts && (
                          <div className="flex w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-teal-700 px-1.5 py-1.5 text-center text-white dark:bg-teal-600">
                            <span className="text-base font-extrabold leading-none">
                              {dateParts.day}
                            </span>
                            <span className="mt-0.5 text-[11px] font-semibold uppercase">
                              {dateParts.monthShort}
                            </span>
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold leading-snug text-slate-900 dark:text-white">
                            {agenda.judul}
                          </h3>
                          {agenda.tanggalKegiatan && (
                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                              {formatTanggalIndonesia(agenda.tanggalKegiatan)}
                            </p>
                          )}
                          {agenda.lokasiKegiatan && (
                            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400">
                              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span className="truncate">{agenda.lokasiKegiatan}</span>
                            </p>
                          )}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
