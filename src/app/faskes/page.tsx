import type { Metadata } from "next";
import { AlertTriangle, Calendar } from "lucide-react";
import { getAllFaskesData } from "@/lib/faskes";
import type { LayananFaskesId } from "@/lib/faskes-utils";
import { FaskesExplorer } from "@/components/faskes/FaskesExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Peta Fasilitas Kesehatan KB",
  description:
    "Peta interaktif dan daftar 104 fasilitas kesehatan KB di Kota Semarang lengkap dengan filter kecamatan, jenis, kepemilikan, layanan KB, dan perlengkapan.",
};

function parseLayanan(raw?: string): LayananFaskesId | "" {
  if (raw === "vasektomi" || raw === "tubektomi" || raw === "iud" || raw === "implan") {
    return raw;
  }
  return "";
}

function formatTanggal(iso: string): string {
  if (!iso) return "Oktober 2026";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

interface FaskesPageProps {
  searchParams: Promise<{
    kecamatan?: string;
    jenis?: string;
    kepemilikan?: string;
    layanan?: string;
    q?: string;
  }>;
}

export default async function FaskesPage({ searchParams }: FaskesPageProps) {
  const params = await searchParams;
  const data = getAllFaskesData();

  const initialFilters = {
    kecamatan: typeof params.kecamatan === "string" ? params.kecamatan : "",
    jenis: typeof params.jenis === "string" ? params.jenis : "",
    kepemilikan: typeof params.kepemilikan === "string" ? params.kepemilikan : "",
    layanan: parseLayanan(params.layanan),
    q: typeof params.q === "string" ? params.q : "",
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header Halaman */}
      <div className="max-w-3xl">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Peta Fasilitas Kesehatan (Faskes) KB
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
          Temukan lokasi 104 fasilitas kesehatan KB di 16 kecamatan Kota Semarang. Saring
          berdasarkan kecamatan, jenis faskes, kepemilikan, atau ketersediaan alat layanan
          Vasektomi, Tubektomi, IUD, dan Implan.
        </p>
      </div>

      {/* Peringatan Ketersediaan Alat (Gaya "Perlu Perhatian" kuning dengan ikon) */}
      <div
        role="note"
        className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950 sm:text-sm dark:border-amber-700/80 dark:bg-amber-950/40 dark:text-amber-100"
      >
        <AlertTriangle
          className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400"
          aria-hidden="true"
        />
        <p>
          <strong>Perlu Perhatian:</strong> Ketersediaan alat tidak menjamin layanan atau jadwal
          tersedia. Hubungi faskes untuk memastikan sebelum datang.
        </p>
      </div>

      {/* Explorer Peta + Filter + Daftar + Detail */}
      <div className="mt-6">
        <FaskesExplorer
          items={data.items}
          kecamatanList={data.kecamatanList}
          jenisList={data.jenisList}
          kepemilikanList={data.kepemilikanList}
          initialFilters={initialFilters}
        />
      </div>

      {/* Catatan Sumber & Tanggal Data */}
      <section
        aria-label="Sumber dan tanggal data faskes"
        className="mt-8 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
      >
        <Calendar className="h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
        <span>
          Sumber data: <strong>Data ASLI faskes KB Kota Semarang (104 faskes, Disdalduk KB)</strong>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          Diimpor terakhir: <strong>{formatTanggal(data.terakhirDiperbarui)}</strong>
        </span>
      </section>
    </div>
  );
}
