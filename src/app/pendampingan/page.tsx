import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpDown, Calendar, Download, Info } from "lucide-react";
import { KELOMPOK_SASARAN_LIST } from "@/lib/constants";
import {
  getDataDasborPendampingan,
  parseKelompokSasaran,
  parseUrutanPendampingan,
  type UrutanPendampingan,
} from "@/lib/pendampingan";
import { getFaskesCountByKecamatan } from "@/lib/faskes";
import { RingkasanCards } from "@/components/pendampingan/RingkasanCards";
import { DaftarKecamatan } from "@/components/pendampingan/DaftarKecamatan";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dasbor Pendampingan Keluarga",
  description:
    "Pantau capaian Tim Pendamping Keluarga (TPK) per 16 kecamatan Kota Semarang untuk calon pengantin, ibu hamil, ibu pasca salin, dan anak di bawah 2 tahun.",
};

const OPSI_URUTAN: { id: UrutanPendampingan; label: string }[] = [
  { id: "terendah", label: "Capaian Terendah" },
  { id: "tertinggi", label: "Capaian Tertinggi" },
  { id: "nama", label: "Nama Kecamatan (A–Z)" },
];

function formatTanggalPembaruan(isoString: string): string {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

interface PendampinganPageProps {
  searchParams: Promise<{ kelompok?: string; urut?: string }>;
}

export default async function PendampinganPage({ searchParams }: PendampinganPageProps) {
  const params = await searchParams;
  const kelompokAktif = parseKelompokSasaran(params.kelompok);
  const urutanAktif = parseUrutanPendampingan(params.urut);

  const data = getDataDasborPendampingan(kelompokAktif, urutanAktif);
  const faskesCountByKecamatan = getFaskesCountByKecamatan();
  const infoKelompok =
    KELOMPOK_SASARAN_LIST.find((k) => k.id === kelompokAktif) ?? KELOMPOK_SASARAN_LIST[0];

  const csvHref = `/api/pendampingan?kelompok=${kelompokAktif}&urut=${urutanAktif}&format=csv`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header Halaman */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Dasbor Pendampingan Keluarga (TPK)
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
            Pantau capaian pendampingan keluarga oleh Tim Pendamping Keluarga di 16 kecamatan
            Kota Semarang. Kecamatan dengan capaian di bawah 70% ditandai khusus agar mudah
            dikenali.
          </p>
        </div>

        <a
          href={csvHref}
          download
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Unduh CSV ({infoKelompok.singkat})
        </a>
      </div>

      {/* Catatan Data Contoh */}
      <div
        role="note"
        className="mt-5 flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs leading-relaxed text-sky-950 sm:text-sm dark:border-sky-800/80 dark:bg-sky-950/40 dark:text-sky-100"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700 dark:text-sky-300" aria-hidden="true" />
        <p>
          <strong>Catatan (Data CONTOH):</strong> Seluruh angka di halaman ini adalah{" "}
          <strong>data contoh (simulasi)</strong> untuk keperluan prototipe SIGAP KB dan bukan
          data resmi Disdalduk KB Kota Semarang.
        </p>
      </div>

      {/* Pilihan 4 Kelompok Sasaran */}
      <section aria-labelledby="pilih-kelompok-heading" className="mt-7">
        <h2
          id="pilih-kelompok-heading"
          className="text-sm font-semibold text-slate-800 dark:text-slate-200"
        >
          Pilih Kelompok Sasaran
        </h2>

        <div
          role="group"
          aria-label="Filter kelompok sasaran pendampingan"
          className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4"
        >
          {KELOMPOK_SASARAN_LIST.map((item) => {
            const aktif = item.id === kelompokAktif;
            return (
              <Link
                key={item.id}
                href={`/pendampingan?kelompok=${item.id}&urut=${urutanAktif}`}
                aria-current={aktif ? "true" : undefined}
                className={`flex min-h-11 items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                  aktif
                    ? "border-teal-700 bg-teal-700 text-white shadow-xs dark:border-teal-500 dark:bg-teal-600 dark:text-white"
                    : "border-slate-300 bg-white text-slate-800 hover:border-teal-500 hover:bg-teal-50/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-teal-600 dark:hover:bg-slate-800"
                }`}
              >
                <span>{item.label}</span>
                {aktif && (
                  <span className="ml-2 rounded-md bg-white/20 px-2 py-0.5 text-[11px] font-bold">
                    Aktif
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        <p className="mt-2.5 text-xs text-slate-600 sm:text-sm dark:text-slate-400">
          {infoKelompok.deskripsi}
        </p>
      </section>

      {/* Empat Angka Ringkasan */}
      <div className="mt-6">
        <RingkasanCards ringkasan={data.ringkasan} />
      </div>

      {/* Bilah Pengurutan & Daftar 16 Kecamatan */}
      <section aria-labelledby="daftar-kecamatan-heading" className="mt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="daftar-kecamatan-heading"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              Capaian per Kecamatan — {infoKelompok.label}
            </h2>
            <p className="text-xs text-slate-600 sm:text-sm dark:text-slate-400">
              Menampilkan {data.items.length} kecamatan. Garis vertikal pada batang menandakan batas
              target 70%.
            </p>
          </div>

          <div
            role="group"
            aria-label="Urutkan daftar kecamatan"
            className="flex flex-wrap items-center gap-1.5"
          >
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
              Urutkan:
            </span>
            {OPSI_URUTAN.map((opsi) => {
              const aktif = opsi.id === urutanAktif;
              return (
                <Link
                  key={opsi.id}
                  href={`/pendampingan?kelompok=${kelompokAktif}&urut=${opsi.id}`}
                  aria-current={aktif ? "true" : undefined}
                  className={`inline-flex min-h-9 items-center rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    aktif
                      ? "border-teal-700 bg-teal-50 text-teal-900 dark:border-teal-500 dark:bg-teal-950 dark:text-teal-200"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {opsi.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="mt-4">
          <DaftarKecamatan
            items={data.items}
            labelKelompok={infoKelompok.label}
            faskesCountByKecamatan={faskesCountByKecamatan}
          />
        </div>
      </section>

      {/* Penjelasan Istilah & Tanggal Periode Data */}
      <section
        aria-labelledby="glosarium-heading"
        className="mt-10 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <h2 id="glosarium-heading" className="text-base font-bold text-slate-900 dark:text-white">
            Penjelasan Istilah &amp; Periode Data
          </h2>
          <div className="inline-flex flex-wrap items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <Calendar className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <span>
              Periode data: <strong>{data.ringkasan.periode}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Pembaruan terakhir:{" "}
              <strong>{formatTanggalPembaruan(data.ringkasan.terakhirDiperbarui)}</strong>
            </span>
          </div>
        </div>

        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-sm font-bold text-slate-900 dark:text-white">Sasaran</dt>
            <dd className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Jumlah seluruh keluarga atau individu yang masuk dalam kelompok target pendampingan
              TPK di suatu kecamatan pada periode berjalan.
            </dd>
          </div>
          <div>
            <dt className="text-sm font-bold text-slate-900 dark:text-white">Didampingi</dt>
            <dd className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Jumlah sasaran yang telah menerima kunjungan, konseling, atau pemantauan langsung oleh
              kader Tim Pendamping Keluarga (bidan, TP PKK, dan kader KB).
            </dd>
          </div>
          <div>
            <dt className="text-sm font-bold text-slate-900 dark:text-white">Capaian</dt>
            <dd className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Persentase keluarga yang sudah didampingi dibandingkan total sasaran (
              <span className="font-medium">Didampingi ÷ Sasaran × 100%</span>). Capaian di bawah{" "}
              <strong>70%</strong> diberi penanda kuning dan label peringatan.
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
