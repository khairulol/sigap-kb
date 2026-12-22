import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { CekSyaratForm } from "@/components/layanan-kb/CekSyaratForm";

export const metadata: Metadata = {
  title: "Cek Syarat Vasektomi (MOP) & Tubektomi (MOW)",
  description:
    "Pengecek syarat awal layanan vasektomi (MOP) dan tubektomi (MOW) di Kota Semarang dengan penjelasan tiap persyaratan.",
};

export default function CekSyaratPage() {
  return (
    <div className="overflow-x-clip">
      <PageHeader
        badge="Pengecekan Mandiri · Kontrasepsi Mantap"
        title="Cek Syarat Vasektomi (MOP) &amp; Tubektomi (MOW)"
        description="Gunakan formulir singkat di bawah ini untuk mengecek apakah Anda telah memenuhi syarat administratif awal layanan kontrasepsi mantap di Kota Semarang. Data hanya diproses di layar ini dan tidak disimpan."
        backLink={
          <Link
            href="/layanan-kb"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sigap-teal transition hover:text-sigap-teal-dark dark:text-teal-400 dark:hover:text-teal-300"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Layanan KB &amp; FAQ
          </Link>
        }
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <CekSyaratForm />
      </div>
    </div>
  );
}
