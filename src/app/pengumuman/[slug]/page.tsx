import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, MapPin, Pin } from "lucide-react";
import { getPublikPengumumanBySlug } from "@/lib/pengumuman";
import {
  formatTanggalIndonesia,
  getLabelKategoriPengumuman,
  splitParagrafTeks,
} from "@/lib/pengumuman-validation";

export const dynamic = "force-dynamic";

interface DetailPengumumanProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: DetailPengumumanProps): Promise<Metadata> {
  const { slug } = await params;
  const item = getPublikPengumumanBySlug(slug);
  if (!item) {
    return {
      title: "Pengumuman Tidak Ditemukan",
    };
  }
  return {
    title: item.judul,
    description: item.ringkasan,
  };
}

export default async function DetailPengumumanPage({ params }: DetailPengumumanProps) {
  const { slug } = await params;
  const item = getPublikPengumumanBySlug(slug);

  if (!item) {
    notFound();
  }

  const paragrafList = splitParagrafTeks(item.isi);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/pengumuman"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke Pengumuman &amp; Agenda
      </Link>

      <article className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <header>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {item.disematkan && (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-700 px-2.5 py-0.5 font-semibold text-white dark:bg-teal-600">
                <Pin className="h-3 w-3" aria-hidden="true" />
                Disematkan
              </span>
            )}
            <span className="inline-flex items-center rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 font-semibold text-teal-900 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200">
              {getLabelKategoriPengumuman(item.kategori)}
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {item.judul}
          </h1>

          <p className="mt-3 text-sm leading-relaxed font-medium text-slate-700 sm:text-base dark:text-slate-300">
            {item.ringkasan}
          </p>

          <dl className="mt-5 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-2 sm:text-sm dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-start gap-2">
              <Calendar
                className="mt-0.5 h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400"
                aria-hidden="true"
              />
              <div>
                <dt className="font-semibold text-slate-900 dark:text-white">Tanggal Terbit</dt>
                <dd className="text-slate-700 dark:text-slate-300">
                  {formatTanggalIndonesia(item.tanggalTerbit)}
                </dd>
              </div>
            </div>

            {item.tanggalBerakhir && (
              <div className="flex items-start gap-2">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-semibold text-slate-900 dark:text-white">Berlaku Hingga</dt>
                  <dd className="text-slate-700 dark:text-slate-300">
                    {formatTanggalIndonesia(item.tanggalBerakhir)}
                  </dd>
                </div>
              </div>
            )}

            {item.tanggalKegiatan && (
              <div className="flex items-start gap-2">
                <Calendar
                  className="mt-0.5 h-4 w-4 shrink-0 text-sky-700 dark:text-sky-400"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-semibold text-slate-900 dark:text-white">
                    Tanggal Kegiatan
                  </dt>
                  <dd className="text-slate-700 dark:text-slate-300">
                    {formatTanggalIndonesia(item.tanggalKegiatan)}
                  </dd>
                </div>
              </div>
            )}

            {item.lokasiKegiatan && (
              <div className="flex items-start gap-2">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-sky-700 dark:text-sky-400"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-semibold text-slate-900 dark:text-white">Lokasi Kegiatan</dt>
                  <dd className="text-slate-700 dark:text-slate-300">{item.lokasiKegiatan}</dd>
                </div>
              </div>
            )}
          </dl>
        </header>

        {/* Isi Teks Biasa per Paragraf (otomatis ter-escape oleh React, tanpa HTML bebas) */}
        <div className="mt-6 space-y-4 border-t border-slate-200 pt-6 text-sm leading-relaxed text-slate-800 sm:text-base dark:border-slate-800 dark:text-slate-200">
          {paragrafList.map((paragraf, idx) => (
            <p key={idx} className="whitespace-pre-line">
              {paragraf}
            </p>
          ))}
        </div>
      </article>
    </div>
  );
}
