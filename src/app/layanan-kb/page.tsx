import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, ShieldCheck, Stethoscope } from "lucide-react";
import { getAllFaq } from "@/lib/faq";
import { FaqExplorer } from "@/components/layanan-kb/FaqExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQ Layanan KB",
  description:
    "Temukan jawaban pertanyaan umum seputar pelayanan KB gratis, syarat akseptor, Panah Asmara, dan persyaratan MOP/MOW di Kota Semarang.",
};

export default function LayananKbPage() {
  const faqItems = getAllFaq();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header Editorial */}
      <div className="max-w-3xl">
        <span className="inline-flex items-center rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-900 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-200">
          Panduan Warga · Layanan Keluarga Berencana
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          FAQ Layanan KB Kota Semarang
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
          Jawaban singkat dan mudah dipahami mengenai syarat pendaftaran, biaya layanan, lama
          proses, KB bergerak (Panah Asmara), hingga persyaratan vasektomi dan tubektomi.
        </p>
      </div>

      {/* Tata Letak Asimetris: 8 Kolom FAQ + 4 Kolom Kartu Aksi Cek Syarat */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-8">
          <FaqExplorer items={faqItems} />
        </div>

        <aside aria-label="Pengecek syarat dan ringkasan layanan" className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
          {/* Kartu Unggulan: Cek Syarat MOP & MOW */}
          <div className="rounded-2xl border-2 border-teal-700 bg-teal-900 p-6 text-white shadow-sm dark:border-teal-500 dark:bg-teal-950">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700/80 text-teal-100">
              <Stethoscope className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-extrabold tracking-tight">
              Cek Syarat Vasektomi (MOP) &amp; Tubektomi (MOW)
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-teal-100">
              Ingin tahu apakah Anda sudah memenuhi syarat awal kontrasepsi mantap? Jawab beberapa
              pertanyaan singkat untuk melihat rincian tiap syaratnya.
            </p>
            <Link
              href="/layanan-kb/cek-syarat"
              className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-teal-950 transition hover:bg-teal-50"
            >
              Mulai Cek Syarat MOP/MOW
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Fakta Singkat Layanan */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Sekilas Layanan KB Semarang
            </h2>
            <ul className="mt-3 space-y-3 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
              <li className="flex items-start gap-2.5">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span>
                  <strong>Gratis:</strong> Pendaftaran, skrining, pencatatan, dan pelayanan KB tidak
                  dipungut biaya.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400"
                  aria-hidden="true"
                />
                <span>
                  <strong>Estimasi waktu:</strong> Daftar ±5 menit, skrining ±20 menit, pemasangan
                  5–15 menit.
                </span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
