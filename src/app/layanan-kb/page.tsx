import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bus,
  ClipboardCheck,
  Clock,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { getAllFaq } from "@/lib/faq";
import { PageHeader } from "@/components/layout/PageHeader";
import { FaqExplorer } from "@/components/layanan-kb/FaqExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQ Layanan KB",
  description:
    "Temukan jawaban pertanyaan umum seputar pelayanan KB gratis, syarat akseptor, Panah Asmara, dan persyaratan MOP/MOW di Kota Semarang.",
};

const JENIS_LAYANAN_KB = [
  {
    title: "MKJP: IUD & Implan",
    badge: "Jangka Panjang",
    description:
      "Metode Kontrasepsi Jangka Panjang yang efektif, aman, dan tersedia gratis di Puskesmas serta faskes KB Kota Semarang.",
    icon: ShieldCheck,
    tone: "mint" as const,
  },
  {
    title: "Kontrasepsi Mantap (MOP & MOW)",
    badge: "Vasektomi & Tubektomi",
    description:
      "Pelayanan metode operasi pria (MOP) dan wanita (MOW) dengan skrining kesehatan terpadu dan persyaratan administratif yang jelas.",
    icon: Stethoscope,
    tone: "blue" as const,
  },
  {
    title: "Layanan KB Bergerak (Panah Asmara)",
    badge: "Jemput Bola",
    description:
      "Mobil unit pelayanan KB keliling yang mendekatkan akses konseling dan pemasangan kontrasepsi langsung ke wilayah kelurahan.",
    icon: Bus,
    tone: "mint" as const,
  },
  {
    title: "Konseling & Pendampingan TPK",
    badge: "Keluarga Berencana",
    description:
      "Edukasi pemilihan metode kontrasepsi dan pendampingan kesehatan reproduksi oleh bidan, kader KB, dan TP PKK.",
    icon: HeartHandshake,
    tone: "blue" as const,
  },
];

const ALUR_LAYANAN = [
  {
    step: "01",
    title: "Pendaftaran (±5 menit)",
    detail: "Bawa KTP / identitas diri dan lakukan pendaftaran akseptor di faskes KB terdekat.",
  },
  {
    step: "02",
    title: "Konseling & Skrining (±20 menit)",
    detail: "Tenaga kesehatan melakukan pemeriksaan awal dan membantu memilih metode paling sesuai.",
  },
  {
    step: "03",
    title: "Pelayanan / Pemasangan (5–15 menit)",
    detail: "Tindakan dilakukan oleh tenaga medis terlatih tanpa dipungut biaya (gratis).",
  },
];

export default function LayananKbPage() {
  const faqItems = getAllFaq();

  return (
    <div className="overflow-x-clip">
      <PageHeader
        badge="Panduan Warga · Layanan Keluarga Berencana"
        title="Layanan KB &amp; FAQ Kota Semarang"
        description="Informasi lengkap mengenai jenis layanan KB, alur prosedur pelayanan gratis, syarat pendaftaran, KB bergerak (Panah Asmara), hingga persyaratan vasektomi (MOP) dan tubektomi (MOW)."
        actions={
          <Link href="/layanan-kb/cek-syarat" className="sigap-btn-primary h-11 px-4 text-sm">
            <Stethoscope className="h-4 w-4" aria-hidden="true" />
            Cek Syarat MOP/MOW
          </Link>
        }
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Ringkasan Jenis Layanan KB */}
        <section aria-labelledby="jenis-layanan-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold tracking-wider text-sigap-teal uppercase dark:text-teal-400">
                Ragam Pelayanan
              </span>
              <h2
                id="jenis-layanan-heading"
                className="mt-1 text-xl font-extrabold text-sigap-navy dark:text-white"
              >
                Jenis Layanan KB yang Tersedia
              </h2>
            </div>
            <Link
              href="/faskes"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sigap-teal hover:underline dark:text-teal-400"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Cari lokasi faskes KB
            </Link>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {JENIS_LAYANAN_KB.map((layanan) => {
              const Icon = layanan.icon;
              return (
                <article key={layanan.title} className="sigap-card-interactive p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${
                        layanan.tone === "mint"
                          ? "bg-sigap-mint text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300"
                          : "bg-sigap-blue text-sigap-navy dark:bg-sky-950/70 dark:text-sky-300"
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-sigap-bg px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {layanan.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-sm font-extrabold text-sigap-navy sm:text-base dark:text-white">
                    {layanan.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                    {layanan.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Prosedur Singkat Pelayanan KB */}
        <section
          aria-labelledby="prosedur-layanan-heading"
          className="sigap-card mt-7 p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sigap-mint text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
                <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="prosedur-layanan-heading"
                  className="text-base font-extrabold text-sigap-navy dark:text-white"
                >
                  Alur &amp; Estimasi Waktu Pelayanan KB
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Proses sederhana, transparan, dan tidak dipungut biaya di faskes KB pemerintah.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sigap-mint/80 px-3 py-1 text-xs font-bold text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Pelayanan KB Gratis
            </span>
          </div>

          <ol className="mt-4 grid gap-4 md:grid-cols-3">
            {ALUR_LAYANAN.map((tahap) => (
              <li
                key={tahap.step}
                className="rounded-xl border border-slate-200/80 bg-sigap-bg/75 p-4 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <span className="inline-flex h-7 items-center rounded-lg bg-sigap-teal px-2.5 font-mono text-xs font-bold text-white dark:bg-teal-600">
                  Tahap {tahap.step}
                </span>
                <h3 className="mt-2.5 text-sm font-bold text-sigap-navy dark:text-white">
                  {tahap.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                  {tahap.detail}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Tata Letak Asimetris: 8 Kolom FAQ + 4 Kolom Kartu Aksi Cek Syarat */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <FaqExplorer items={faqItems} />
          </div>

          <aside
            aria-label="Pengecek syarat dan ringkasan layanan"
            className="space-y-5 lg:sticky lg:top-24 lg:col-span-4"
          >
            {/* Kartu Unggulan: Cek Syarat MOP & MOW */}
            <div className="rounded-2xl border border-sigap-teal bg-gradient-to-br from-sigap-navy via-[#133A46] to-sigap-teal p-6 text-white shadow-[0_12px_30px_-14px_rgba(8,127,115,0.45)] dark:border-teal-600/80">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-sigap-mint backdrop-blur-xs">
                <Stethoscope className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold tracking-tight">
                Cek Syarat Vasektomi (MOP) &amp; Tubektomi (MOW)
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-100/90">
                Ingin tahu apakah Anda sudah memenuhi syarat awal kontrasepsi mantap? Jawab beberapa
                pertanyaan singkat untuk melihat rincian tiap syaratnya.
              </p>
              <Link
                href="/layanan-kb/cek-syarat"
                className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-sigap-navy shadow-xs transition hover:bg-sigap-mint"
              >
                Mulai Cek Syarat MOP/MOW
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Fakta Singkat Layanan */}
            <div className="sigap-card p-5">
              <h2 className="text-sm font-extrabold text-sigap-navy dark:text-white">
                Sekilas Layanan KB Semarang
              </h2>
              <ul className="mt-3.5 space-y-3 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                <li className="flex items-start gap-2.5 rounded-xl bg-sigap-mint/45 p-3 dark:bg-teal-950/35">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-sigap-teal dark:text-teal-400"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="text-sigap-navy dark:text-white">Gratis:</strong>{" "}
                    Pendaftaran, skrining, pencatatan, dan pelayanan KB tidak dipungut biaya.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 rounded-xl bg-sigap-blue/65 p-3 dark:bg-sky-950/35">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-sigap-teal dark:text-teal-400"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="text-sigap-navy dark:text-white">Estimasi waktu:</strong>{" "}
                    Daftar ±5 menit, skrining ±20 menit, pemasangan 5–15 menit.
                  </span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
