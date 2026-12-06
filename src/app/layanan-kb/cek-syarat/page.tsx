import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CekSyaratForm } from "@/components/layanan-kb/CekSyaratForm";

export const metadata: Metadata = {
  title: "Cek Syarat Vasektomi (MOP) & Tubektomi (MOW)",
  description:
    "Pengecek syarat awal layanan vasektomi (MOP) dan tubektomi (MOW) di Kota Semarang dengan penjelasan tiap persyaratan.",
};

export default function CekSyaratPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/layanan-kb"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke FAQ Layanan KB
      </Link>

      <div className="mt-4 max-w-3xl">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Cek Syarat Vasektomi (MOP) &amp; Tubektomi (MOW)
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
          Gunakan formulir singkat di bawah ini untuk mengecek apakah Anda telah memenuhi syarat
          administratif awal layanan kontrasepsi mantap di Kota Semarang. Data yang Anda masukkan
          hanya diproses di layar ini dan tidak disimpan.
        </p>
      </div>

      <div className="mt-7">
        <CekSyaratForm />
      </div>
    </div>
  );
}
