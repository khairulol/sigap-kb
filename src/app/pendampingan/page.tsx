import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowUpDown, Calendar, Download } from "lucide-react";
import { KELOMPOK_SASARAN_LIST } from "@/lib/constants";
import {
  getDataDasborPendampingan,
  parseKelompokSasaran,
  parseUrutanPendampingan,
  type UrutanPendampingan,
} from "@/lib/pendampingan";
import { getKelompokAccentTheme } from "@/lib/pendampingan-theme";
import { getFaskesCountByKecamatan } from "@/lib/faskes";
import { PageHeader } from "@/components/layout/PageHeader";
import { RingkasanCards } from "@/components/pendampingan/RingkasanCards";
import { CapaianChart } from "@/components/pendampingan/CapaianChart";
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
  const activeTheme = getKelompokAccentTheme(kelompokAktif);

  const kecamatanPerluPerhatian = data.items.filter((item) => item.diBawahTarget);
  const csvHref = `/api/pendampingan?kelompok=${kelompokAktif}&urut=${urutanAktif}&format=csv`;

  return (
    <div className="overflow-x-clip">
      <PageHeader
        badge={`Pemantauan TPK · Periode ${data.ringkasan.periode}`}
        title="Dasbor Pendampingan Keluarga (TPK)"
        description="Pantau capaian pendampingan keluarga oleh Tim Pendamping Keluarga di 16 kecamatan Kota Semarang. Kecamatan dengan capaian di bawah 70% ditandai khusus agar mudah dikenali dan ditindaklanjuti."
        actions={
          <a href={csvHref} download className="sigap-btn-primary h-11 px-4 text-sm">
            <Download className="h-4 w-4" aria-hidden="true" />
            Unduh CSV ({infoKelompok.singkat})
          </a>
        }
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Pilihan 4 Kelompok Sasaran dengan Aksen Warna Konsisten */}
        <section aria-labelledby="pilih-kelompok-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="pilih-kelompok-heading"
              className="text-sm font-bold text-sigap-navy dark:text-slate-200"
            >
              Pilih Kelompok Sasaran
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold ${activeTheme.badgeClass}`}
            >
              <span className={`h-2 w-2 rounded-full ${activeTheme.dotClass}`} aria-hidden="true" />
              Aktif: {infoKelompok.label}
            </span>
          </div>

          <div
            role="group"
            aria-label="Filter kelompok sasaran pendampingan"
            className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {KELOMPOK_SASARAN_LIST.map((item) => {
              const aktif = item.id === kelompokAktif;
              const itemTheme = getKelompokAccentTheme(item.id);
              return (
                <Link
                  key={item.id}
                  href={`/pendampingan?kelompok=${item.id}&urut=${urutanAktif}`}
                  aria-current={aktif ? "true" : undefined}
                  className={`flex min-h-12 items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                    aktif
                      ? itemTheme.activeCardClass
                      : "border-slate-200/90 bg-white text-sigap-navy shadow-2xs hover:-translate-y-0.5 hover:border-sigap-teal/40 hover:bg-sigap-mint/25 motion-reduce:hover:translate-y-0 dark:border-slate-800 dark:bg-[#111C26] dark:text-slate-200 dark:hover:border-teal-600/60 dark:hover:bg-slate-800"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        aktif ? "bg-white" : itemTheme.dotClass
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {aktif && (
                    <span className="ml-2 rounded-md bg-white/20 px-2 py-0.5 text-[11px] font-bold">
                      Aktif
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          <p className="mt-3 text-xs text-slate-600 sm:text-sm dark:text-slate-400">
            {infoKelompok.deskripsi}
          </p>
        </section>

        {/* Empat Angka Ringkasan */}
        <div className="mt-6">
          <RingkasanCards ringkasan={data.ringkasan} kelompok={kelompokAktif} />
        </div>

        {/* Sorotan Khusus Kecamatan Di Bawah 70% */}
        {kecamatanPerluPerhatian.length > 0 && (
          <div
            role="note"
            className="mt-6 rounded-2xl border border-amber-300/90 bg-sigap-amber/80 p-4 sm:p-5 dark:border-amber-800/80 dark:bg-amber-950/35"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-200/85 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-amber-950 dark:text-amber-100">
                  {kecamatanPerluPerhatian.length} Kecamatan dengan Capaian di Bawah Target 70% (
                  {infoKelompok.singkat})
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/90">
                  Wilayah berikut memerlukan percepatan pendampingan TPK untuk mencapai batas minimal
                  70%:
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {kecamatanPerluPerhatian.map((kec) => (
                    <span
                      key={kec.id}
                      className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-white/90 px-2.5 py-1 text-xs font-semibold text-amber-950 dark:border-amber-800 dark:bg-amber-950/80 dark:text-amber-200"
                    >
                      {kec.kecamatan}
                      <span className="font-mono text-[11px] font-bold text-amber-800 dark:text-amber-300">
                        {kec.capaian.toLocaleString("id-ID", {
                          minimumFractionDigits: 1,
                          maximumFractionDigits: 1,
                        })}
                        %
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Visualisasi Grafik Capaian */}
        <div className="mt-7">
          <CapaianChart
            items={data.items}
            kelompok={kelompokAktif}
            labelKelompok={infoKelompok.label}
          />
        </div>

        {/* Bilah Pengurutan & Daftar 16 Kecamatan */}
        <section aria-labelledby="daftar-kecamatan-heading" className="mt-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="daftar-kecamatan-heading"
                className="text-lg font-extrabold text-sigap-navy dark:text-white"
              >
                Rincian Capaian per Kecamatan — {infoKelompok.label}
              </h2>
              <p className="text-xs text-slate-600 sm:text-sm dark:text-slate-400">
                Menampilkan {data.items.length} kecamatan. Garis vertikal pada batang menandakan
                batas target 70%.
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
                    className={`inline-flex min-h-9 items-center rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      aktif
                        ? "border-sigap-teal bg-sigap-mint text-sigap-teal dark:border-teal-500 dark:bg-teal-950/80 dark:text-teal-200"
                        : "border-slate-300/90 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#111C26] dark:text-slate-300 dark:hover:bg-slate-800"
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
              kelompok={kelompokAktif}
              faskesCountByKecamatan={faskesCountByKecamatan}
            />
          </div>
        </section>

        {/* Penjelasan Istilah & Tanggal Periode Data */}
        <section aria-labelledby="glosarium-heading" className="sigap-card mt-10 p-5 sm:p-6">
          <div className="flex flex-col gap-3 border-b border-slate-200/80 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
            <h2
              id="glosarium-heading"
              className="text-base font-bold text-sigap-navy dark:text-white"
            >
              Penjelasan Istilah &amp; Periode Data
            </h2>
            <div className="inline-flex flex-wrap items-center gap-2 rounded-xl bg-sigap-bg px-3 py-1.5 text-xs font-medium text-slate-700 dark:bg-slate-900 dark:text-slate-300">
              <Calendar className="h-4 w-4 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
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

          <dl className="mt-4 grid gap-5 sm:grid-cols-3">
            <div className="rounded-xl bg-sigap-bg/70 p-4 dark:bg-slate-900/60">
              <dt className="text-sm font-bold text-sigap-navy dark:text-white">Sasaran</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Jumlah seluruh keluarga atau individu yang masuk dalam kelompok target pendampingan
                TPK di suatu kecamatan pada periode berjalan.
              </dd>
            </div>
            <div className="rounded-xl bg-sigap-bg/70 p-4 dark:bg-slate-900/60">
              <dt className="text-sm font-bold text-sigap-navy dark:text-white">Didampingi</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Jumlah sasaran yang telah menerima kunjungan, konseling, atau pemantauan langsung
                oleh kader Tim Pendamping Keluarga (bidan, TP PKK, dan kader KB).
              </dd>
            </div>
            <div className="rounded-xl bg-sigap-amber/45 p-4 dark:bg-amber-950/25">
              <dt className="text-sm font-bold text-sigap-navy dark:text-white">Capaian</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                Persentase keluarga yang sudah didampingi dibandingkan total sasaran (
                <span className="font-semibold">Didampingi ÷ Sasaran × 100%</span>). Capaian di
                bawah <strong>70%</strong> diberi penanda kuning dan label peringatan.
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
