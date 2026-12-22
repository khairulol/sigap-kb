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
  Sparkles,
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
import { PageHeader } from "@/components/layout/PageHeader";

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
    return "border-sky-200 bg-sigap-blue text-sigap-navy dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200";
  }
  if (kategori === "layanan") {
    return "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200";
  }
  return "border-sigap-teal/20 bg-sigap-mint text-sigap-teal dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200";
}

function getKategoriAccentBar(kategori: KategoriPengumuman): string {
  if (kategori === "agenda") return "bg-[#1C5D99] dark:bg-sky-500";
  if (kategori === "layanan") return "bg-emerald-600 dark:bg-emerald-500";
  return "bg-sigap-teal dark:bg-teal-500";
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

function getAgendaDateParts(isoDate: string): { day: string; monthShort: string; year: string } {
  const [y, m, d] = isoDate.slice(0, 10).split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = String(d).padStart(2, "0");
  const monthShort = new Intl.DateTimeFormat("id-ID", {
    month: "short",
    timeZone: "UTC",
  }).format(dt);
  return { day, monthShort, year: String(y) };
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
    <div className="overflow-x-clip">
      <PageHeader
        badge="Informasi Resmi · Disdalduk KB Kota Semarang"
        title="Pengumuman &amp; Agenda"
        description="Ikuti pengumuman resmi, jadwal kegiatan pelayanan lapangan mendatang, serta pembaruan informasi layanan KB bagi warga Kota Semarang."
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Filter Kategori + Pencarian */}
        <section
          aria-label="Penyaring pengumuman dan agenda"
          className="sigap-card flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between"
        >
          <div
            role="group"
            aria-label="Filter kategori"
            className="flex flex-wrap items-center gap-2"
          >
            <Link
              href={buildPageHref({ kategori: "semua", q: query })}
              aria-current={kategoriAktif === "semua" ? "true" : undefined}
              className={`inline-flex h-10 items-center rounded-xl px-4 text-sm font-semibold transition ${
                kategoriAktif === "semua"
                  ? "bg-sigap-teal text-white shadow-xs dark:bg-teal-600"
                  : "border border-slate-300/90 bg-white text-sigap-navy hover:border-sigap-teal/40 hover:bg-sigap-mint/35 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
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
                  className={`inline-flex h-10 items-center rounded-xl px-4 text-sm font-semibold transition ${
                    aktif
                      ? "bg-sigap-teal text-white shadow-xs dark:bg-teal-600"
                      : "border border-slate-300/90 bg-white text-sigap-navy hover:border-sigap-teal/40 hover:bg-sigap-mint/35 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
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
              className="h-10 min-w-0 flex-1 rounded-xl border border-slate-300/90 bg-sigap-bg/70 px-3.5 text-sm text-sigap-navy placeholder:text-slate-500 transition focus:border-sigap-teal focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400"
            />
            <button type="submit" className="sigap-btn-primary h-10 shrink-0 px-4 text-sm">
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Cari</span>
            </button>
            {query && (
              <Link
                href={buildPageHref({ kategori: kategoriAktif, q: "" })}
                aria-label="Hapus kata kunci pencarian"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </form>
        </section>

        {/* Tata Letak 2 Kolom di Desktop: Daftar Utama + Agenda Mendatang */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Daftar Pengumuman */}
          <section aria-labelledby="daftar-pengumuman-heading" className="lg:col-span-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="daftar-pengumuman-heading"
                className="text-lg font-extrabold text-sigap-navy dark:text-white"
              >
                {kategoriAktif === "semua"
                  ? "Daftar Pengumuman & Agenda"
                  : `Kategori: ${getLabelKategoriPengumuman(kategoriAktif)}`}
              </h2>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Menampilkan <strong>{data.items.length}</strong> dari <strong>{data.total}</strong>{" "}
                item
                {query ? ` untuk "${query}"` : ""}
              </p>
            </div>

            {data.items.length === 0 ? (
              <div className="sigap-card mt-4 p-8 text-center sm:p-10">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sigap-mint text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
                  <Megaphone className="h-7 w-7" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-extrabold text-sigap-navy dark:text-white">
                  Belum ada pengumuman yang sesuai
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {query || kategoriAktif !== "semua"
                    ? "Coba pilih kategori lain atau hapus kata kunci pencarian untuk melihat seluruh informasi layanan dan agenda."
                    : "Informasi pengumuman resmi dan jadwal agenda kegiatan akan segera ditampilkan di halaman ini."}
                </p>
                {(kategoriAktif !== "semua" || query) && (
                  <Link href="/pengumuman" className="sigap-btn-primary mt-5 h-10 px-5 text-sm">
                    Tampilkan semua pengumuman
                  </Link>
                )}
              </div>
            ) : (
              <ul className="mt-4 space-y-4">
                {data.items.map((item) => {
                  const dateParts = getAgendaDateParts(item.tanggalKegiatan ?? item.tanggalTerbit);
                  return (
                    <li key={item.id}>
                      <article
                        className={`relative overflow-hidden rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 ${
                          item.disematkan
                            ? "border-sigap-teal/40 bg-gradient-to-br from-sigap-mint/35 via-white to-white shadow-[0_6px_22px_-12px_rgba(8,127,115,0.25)] dark:border-teal-700/80 dark:from-teal-950/35 dark:via-[#111C26] dark:to-[#111C26]"
                            : "sigap-card-interactive"
                        }`}
                      >
                        <div
                          aria-hidden="true"
                          className={`h-1 w-full ${getKategoriAccentBar(item.kategori)}`}
                        />

                        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
                          {/* Blok Tanggal Berita/Agenda */}
                          <div className="hidden w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-slate-200/80 bg-sigap-bg py-2.5 text-center sm:flex dark:border-slate-800 dark:bg-slate-900">
                            <span className="text-xl font-extrabold leading-none text-sigap-navy dark:text-white">
                              {dateParts.day}
                            </span>
                            <span className="mt-1 text-[11px] font-bold tracking-wide text-sigap-teal uppercase dark:text-teal-400">
                              {dateParts.monthShort}
                            </span>
                            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                              {dateParts.year}
                            </span>
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              {item.disematkan && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-sigap-teal px-2.5 py-0.5 font-semibold text-white dark:bg-teal-600">
                                  <Pin className="h-3 w-3" aria-hidden="true" />
                                  Disematkan
                                </span>
                              )}
                              <span
                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold ${getKategoriBadgeStyle(item.kategori)}`}
                              >
                                {getLabelKategoriPengumuman(item.kategori)}
                              </span>
                              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                                Terbit: {formatTanggalIndonesia(item.tanggalTerbit)}
                              </span>
                            </div>

                            <h3 className="mt-2.5 text-lg font-extrabold leading-snug text-sigap-navy dark:text-white">
                              <Link
                                href={`/pengumuman/${item.slug}`}
                                className="transition hover:text-sigap-teal hover:underline dark:hover:text-teal-300"
                              >
                                {item.judul}
                              </Link>
                            </h3>

                            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                              {item.ringkasan}
                            </p>

                            {(item.tanggalKegiatan || item.lokasiKegiatan) && (
                              <div className="mt-3.5 flex flex-wrap gap-x-4 gap-y-1.5 rounded-xl bg-sigap-blue/65 px-3.5 py-2.5 text-xs text-sigap-navy dark:bg-slate-800/80 dark:text-slate-200">
                                {item.tanggalKegiatan && (
                                  <span className="inline-flex items-center gap-1.5 font-semibold">
                                    <Calendar
                                      className="h-3.5 w-3.5 text-sigap-teal dark:text-teal-400"
                                      aria-hidden="true"
                                    />
                                    Jadwal: {formatTanggalIndonesia(item.tanggalKegiatan)}
                                  </span>
                                )}
                                {item.lokasiKegiatan && (
                                  <span className="inline-flex items-center gap-1.5 font-medium">
                                    <MapPin
                                      className="h-3.5 w-3.5 text-sigap-teal dark:text-teal-400"
                                      aria-hidden="true"
                                    />
                                    {item.lokasiKegiatan}
                                  </span>
                                )}
                              </div>
                            )}

                            <div className="mt-4">
                              <Link
                                href={`/pengumuman/${item.slug}`}
                                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sigap-teal transition hover:text-sigap-teal-dark dark:text-teal-400 dark:hover:text-teal-300"
                              >
                                Baca selengkapnya
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Penomoran Halaman */}
            {data.totalPages > 1 && (
              <nav
                aria-label="Navigasi halaman pengumuman"
                className="sigap-card mt-6 flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                {data.page > 1 ? (
                  <Link
                    href={buildPageHref({
                      kategori: kategoriAktif,
                      q: query,
                      page: data.page - 1,
                    })}
                    className="sigap-btn-secondary h-10 px-3.5 text-sm"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Sebelumnya
                  </Link>
                ) : (
                  <span className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-600">
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Sebelumnya
                  </span>
                )}

                <span className="text-xs font-semibold text-slate-600 sm:text-sm dark:text-slate-300">
                  Halaman <strong className="text-sigap-navy dark:text-white">{data.page}</strong>{" "}
                  dari <strong className="text-sigap-navy dark:text-white">{data.totalPages}</strong>
                </span>

                {data.page < data.totalPages ? (
                  <Link
                    href={buildPageHref({
                      kategori: kategoriAktif,
                      q: query,
                      page: data.page + 1,
                    })}
                    className="sigap-btn-secondary h-10 px-3.5 text-sm"
                  >
                    Berikutnya
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <span className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-600">
                    Berikutnya
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}
              </nav>
            )}
          </section>

          {/* Sidebar: Agenda Mendatang Urut Terdekat */}
          <aside aria-labelledby="agenda-mendatang-heading" className="lg:sticky lg:top-24 lg:col-span-4">
            <div className="sigap-card p-5">
              <div className="flex items-center gap-2.5 border-b border-slate-200/80 pb-3.5 dark:border-slate-800">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sigap-mint text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
                  <Calendar className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="agenda-mendatang-heading"
                    className="text-base font-extrabold text-sigap-navy dark:text-white"
                  >
                    Agenda Mendatang
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Jadwal kegiatan terdekat
                  </p>
                </div>
              </div>

              {data.agendaMendatang.length === 0 ? (
                <div className="mt-4 rounded-xl bg-sigap-bg p-5 text-center dark:bg-slate-950">
                  <Sparkles
                    className="mx-auto h-6 w-6 text-sigap-teal/70 dark:text-teal-400"
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-xs font-semibold text-sigap-navy dark:text-slate-200">
                    Belum ada agenda terjadwal
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Jadwal kegiatan mendatang akan tampil otomatis di sini.
                  </p>
                </div>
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
                          className="flex items-start gap-3 rounded-xl border border-slate-200/90 bg-white p-3 transition hover:border-sigap-teal/50 hover:bg-sigap-mint/30 dark:border-slate-800 dark:bg-[#111C26] dark:hover:border-teal-600 dark:hover:bg-teal-950/30"
                        >
                          {dateParts && (
                            <div className="flex w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-sigap-teal px-1.5 py-2 text-center text-white shadow-2xs dark:bg-teal-600">
                              <span className="text-base font-extrabold leading-none">
                                {dateParts.day}
                              </span>
                              <span className="mt-0.5 text-[10px] font-bold uppercase">
                                {dateParts.monthShort}
                              </span>
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <h3 className="text-sm font-bold leading-snug text-sigap-navy dark:text-white">
                              {agenda.judul}
                            </h3>
                            {agenda.tanggalKegiatan && (
                              <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                                {formatTanggalIndonesia(agenda.tanggalKegiatan)}
                              </p>
                            )}
                            {agenda.lokasiKegiatan && (
                              <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                                <MapPin className="h-3 w-3 shrink-0 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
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
    </div>
  );
}
