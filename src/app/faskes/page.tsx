import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { getAllFaskesData } from "@/lib/faskes";
import type { LayananFaskesId } from "@/lib/faskes-utils";
import { PageHeader } from "@/components/layout/PageHeader";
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
    <div className="overflow-x-clip">
      <PageHeader
        badge={`Sistem Informasi Geografis · ${data.items.length} Faskes KB`}
        title="Peta Fasilitas Kesehatan (Faskes) KB"
        description="Temukan lokasi fasilitas kesehatan KB di 16 kecamatan Kota Semarang. Saring berdasarkan kecamatan, jenis faskes, kepemilikan, atau ketersediaan alat layanan Vasektomi, Tubektomi, IUD, dan Implan."
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Peringatan Ketersediaan Alat */}
        <div
          role="note"
          className="flex items-start gap-3 rounded-2xl border border-amber-300/90 bg-sigap-amber/85 px-4 py-3.5 text-xs leading-relaxed text-amber-950 sm:text-sm dark:border-amber-700/80 dark:bg-amber-950/40 dark:text-amber-100"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400"
            aria-hidden="true"
          />
          <p>
            <strong>Perlu Perhatian:</strong> Ketersediaan alat tidak menjamin layanan atau jadwal
            tersedia. Hubungi faskes terkait untuk memastikan jadwal pelayanan sebelum berkunjung.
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
      </div>
    </div>
  );
}
