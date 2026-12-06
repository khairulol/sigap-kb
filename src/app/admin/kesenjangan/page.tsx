import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Download,
  Info,
  MinusCircle,
} from "lucide-react";
import { getAdminSession } from "@/lib/admin-auth";
import {
  getDataKesenjangan,
  parseFilterLayananKesenjangan,
  parseUrutanKesenjangan,
  type FilterLayananKesenjangan,
  type UrutanKesenjangan,
} from "@/lib/kesenjangan";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Analisis Kesenjangan Layanan",
  description:
    "Ringkasan ketersediaan alat layanan KB tercatat dan capaian pendampingan gabungan 4 kelompok per 16 kecamatan Kota Semarang.",
};

const OPSI_URUTAN: { id: UrutanKesenjangan; label: string }[] = [
  { id: "nama", label: "Nama Kecamatan (A–Z)" },
  { id: "faskes", label: "Jumlah Faskes (Tersedikit)" },
  { id: "capaian", label: "Capaian Terendah" },
];

const OPSI_LAYANAN: { id: FilterLayananKesenjangan; label: string }[] = [
  { id: "semua", label: "Semua Kecamatan" },
  { id: "vasektomi", label: "Belum tercatat Vasektomi" },
  { id: "tubektomi", label: "Belum tercatat Tubektomi" },
  { id: "iud", label: "Belum tercatat IUD" },
  { id: "implan", label: "Belum tercatat Implan" },
];

interface KesenjanganPageProps {
  searchParams: Promise<{ urut?: string; layanan?: string }>;
}

function renderCellLayanan(count: number) {
  if (count === 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
        <MinusCircle className="h-3.5 w-3.5 shrink-0 text-slate-600 dark:text-slate-400" aria-hidden="true" />
        Belum tercatat
      </span>
    );
  }
  return (
    <span className="font-bold tabular-nums text-slate-900 dark:text-white">
      {count}
    </span>
  );
}

export default async function AdminKesenjanganPage({
  searchParams,
}: KesenjanganPageProps) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/kesenjangan");
  }

  const params = await searchParams;
  const urutAktif = parseUrutanKesenjangan(params.urut);
  const layananAktif = parseFilterLayananKesenjangan(params.layanan);

  const data = getDataKesenjangan(urutAktif, layananAktif);
  const csvHref = `/api/admin/kesenjangan?urut=${urutAktif}&layanan=${layananAktif}&format=csv`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <AdminNav username={session.username} />

      {/* Header & Tombol Unduh CSV */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Analisis Kesenjangan Layanan per Kecamatan
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Menampilkan jumlah faskes aktif yang tercatat memiliki alat layanan KB serta capaian
            pendampingan gabungan 4 kelompok sasaran (periode {data.periodePendampingan}) di 16
            kecamatan Kota Semarang.
          </p>
        </div>

        <a
          href={csvHref}
          download
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Unduh CSV
        </a>
      </div>

      {/* Catatan Tetap (Disclaimer Resmi) */}
      <div
        role="note"
        className="mt-5 flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs leading-relaxed text-sky-950 sm:text-sm dark:border-sky-800/80 dark:bg-sky-950/40 dark:text-sky-100"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700 dark:text-sky-300" aria-hidden="true" />
        <p>
          <strong>Catatan Data:</strong> Berdasarkan data alat dari Disdalduk KB per{" "}
          <strong>3 November 2026</strong>. Menunjukkan alat yang tercatat, bukan jaminan ada atau
          tidaknya layanan. Mohon konfirmasi ke lapangan.
        </p>
      </div>

      {/* 4 Kartu Ringkasan: Jumlah Kecamatan yang Belum Tercatat per Layanan */}
      <section aria-labelledby="ringkasan-belum-tercatat-heading" className="mt-6">
        <h2
          id="ringkasan-belum-tercatat-heading"
          className="text-sm font-bold text-slate-800 dark:text-slate-200"
        >
          Kecamatan yang Belum Tercatat Memiliki Faskes Beralat Layanan KB (dari{" "}
          {data.ringkasan.totalKecamatan} Kecamatan)
        </h2>

        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              { key: "vasektomi" as const, label: "Vasektomi", alat: "Vasektomi Kit" },
              { key: "tubektomi" as const, label: "Tubektomi", alat: "Minilaparotomi / Laparoskopi" },
              { key: "iud" as const, label: "IUD", alat: "IUD Kit" },
              { key: "implan" as const, label: "Implan", alat: "Implant Removal Kit" },
            ]
          ).map((card) => {
            const count = data.ringkasan[card.key];
            return (
              <div
                key={card.key}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-400">
                  <span className="text-sm font-semibold">{card.label}</span>
                  <MinusCircle className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {count} Kecamatan
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Belum tercatat memiliki {card.alat}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Filter Layanan & Pengurutan */}
      <section
        aria-label="Filter layanan dan pengurutan tabel kesenjangan"
        className="mt-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div>
          <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">
            Saring berdasarkan layanan:
          </span>
          <div
            role="group"
            aria-label="Filter layanan belum tercatat"
            className="mt-2 flex flex-wrap gap-1.5"
          >
            {OPSI_LAYANAN.map((opt) => {
              const aktif = opt.id === layananAktif;
              return (
                <Link
                  key={opt.id}
                  href={`/admin/kesenjangan?urut=${urutAktif}&layanan=${opt.id}`}
                  aria-current={aktif ? "true" : undefined}
                  className={`inline-flex min-h-9 items-center rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    aktif
                      ? "border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {opt.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-200 pt-3 dark:border-slate-800">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-300">
            <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
            Urutkan:
          </span>
          {OPSI_URUTAN.map((opt) => {
            const aktif = opt.id === urutAktif;
            return (
              <Link
                key={opt.id}
                href={`/admin/kesenjangan?urut=${opt.id}&layanan=${layananAktif}`}
                aria-current={aktif ? "true" : undefined}
                className={`inline-flex min-h-9 items-center rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  aktif
                    ? "border-teal-700 bg-teal-50 text-teal-900 dark:border-teal-500 dark:bg-teal-950 dark:text-teal-200"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {opt.label}
              </Link>
            );
          })}
        </div>
      </section>

      <p className="mt-4 text-xs font-semibold text-slate-600 dark:text-slate-400">
        Menampilkan {data.rows.length} dari {data.totalBarisSebelumFilter} kecamatan (hanya faskes
        dengan status aktif). Klik nama kecamatan untuk membuka daftar faskes di peta publik.
      </p>

      {/* Tabel 16 Kecamatan */}
      <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 uppercase dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
              <tr>
                <th scope="col" className="px-4 py-3.5">Kecamatan</th>
                <th scope="col" className="px-4 py-3.5 text-center">Faskes Aktif</th>
                <th scope="col" className="px-4 py-3.5 text-center">Vasektomi</th>
                <th scope="col" className="px-4 py-3.5 text-center">Tubektomi</th>
                <th scope="col" className="px-4 py-3.5 text-center">IUD</th>
                <th scope="col" className="px-4 py-3.5 text-center">Implan</th>
                <th scope="col" className="px-4 py-3.5">Capaian Pendampingan (4 Kelompok)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {data.rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-sm text-slate-600 dark:text-slate-400"
                  >
                    Seluruh kecamatan sudah tercatat memiliki faskes beralat layanan ini.
                  </td>
                </tr>
              ) : (
                data.rows.map((row) => (
                  <tr key={row.kecamatan}>
                    <td className="px-4 py-3.5 font-bold">
                      <Link
                        href={`/faskes?kecamatan=${encodeURIComponent(row.kecamatan)}`}
                        className="text-teal-800 underline decoration-teal-400 underline-offset-2 hover:text-teal-950 dark:text-teal-300 dark:hover:text-teal-100"
                      >
                        Kec. {row.kecamatan}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-center font-bold tabular-nums text-slate-900 dark:text-white">
                      {row.jumlahFaskes}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      {renderCellLayanan(row.vasektomi)}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      {renderCellLayanan(row.tubektomi)}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      {renderCellLayanan(row.iud)}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      {renderCellLayanan(row.implan)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`font-extrabold tabular-nums ${
                            row.diBawah70
                              ? "text-amber-900 dark:text-amber-300"
                              : "text-teal-800 dark:text-teal-300"
                          }`}
                        >
                          {row.capaianPendampingan.toLocaleString("id-ID", {
                            minimumFractionDigits: 1,
                            maximumFractionDigits: 1,
                          })}
                          %
                        </span>
                        {row.diBawah70 ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400 bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-950 dark:border-amber-700 dark:bg-amber-900/70 dark:text-amber-100">
                            <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                            Di bawah 70%
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-200">
                            <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                            Memenuhi target
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
