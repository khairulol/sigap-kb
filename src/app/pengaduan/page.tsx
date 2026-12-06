import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldAlert,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Pengaduan dan Kontak",
  description:
    "Panduan kanal pengaduan layanan (LAPORSEMAR), permohonan informasi publik (PPID), serta alamat, telepon, email, WhatsApp, dan jam kerja Disdalduk KB Kota Semarang.",
};

export const LAPORSEMAR_URL = "https://laporsemar.semarangkota.go.id/";

export default function PengaduanPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header Halaman */}
      <div className="max-w-3xl">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Pengaduan dan Kontak
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
          Pilih kanal komunikasi yang sesuai agar laporan, permohonan data, atau pertanyaan Anda
          dapat ditangani lebih cepat dan tepat sasaran.
        </p>
      </div>

      {/* Panduan Memilih Kanal */}
      <section aria-labelledby="pilih-kanal-heading" className="mt-7">
        <h2
          id="pilih-kanal-heading"
          className="text-lg font-bold text-slate-900 dark:text-white"
        >
          Kapan Memakai Kanal Mana?
        </h2>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {/* Kanal 1: LAPORSEMAR */}
          <article className="flex flex-col justify-between rounded-2xl border-2 border-teal-700/80 bg-teal-50/50 p-5 shadow-xs dark:border-teal-600/80 dark:bg-teal-950/30">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white dark:bg-teal-600">
                <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3.5 text-base font-bold text-slate-900 dark:text-white">
                Pengaduan Layanan &amp; Wewenang
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                Gunakan portal resmi <strong>LAPORSEMAR</strong> untuk menyampaikan pengaduan
                kualitas pelayanan publik atau dugaan penyalahgunaan wewenang di lingkungan
                Pemerintah Kota Semarang.
              </p>
            </div>
            <div className="mt-5">
              <a
                href={LAPORSEMAR_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
              >
                <span>Buka Portal LAPORSEMAR (tab baru)</span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </article>

          {/* Kanal 2: PPID */}
          <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3.5 text-base font-bold text-slate-900 dark:text-white">
                Permohonan Informasi Publik (PPID)
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                Gunakan halaman <strong>PPID</strong> bila Anda membutuhkan dokumen, data
                program, atau informasi publik resmi dengan nomor tiket pelacakan.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/ppid"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                Ajukan PPID
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/ppid/lacak"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-teal-700 hover:underline dark:text-teal-400"
              >
                Lacak Tiket
              </Link>
            </div>
          </article>

          {/* Kanal 3: Pertanyaan Umum */}
          <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3.5 text-base font-bold text-slate-900 dark:text-white">
                Pertanyaan Umum &amp; Konsultasi
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                Untuk pertanyaan umum seputar layanan KB, jadwal, atau informasi kantor, hubungi
                kami melalui WhatsApp, telepon, email, atau datang langsung pada jam kerja.
              </p>
            </div>
            <div className="mt-5">
              <a
                href="#kontak-kantor"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline dark:text-teal-400"
              >
                Lihat rincian kontak di bawah
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </article>
        </div>
      </section>

      {/* Kartu Kontak & Jam Kerja */}
      <section
        id="kontak-kantor"
        aria-labelledby="kontak-kantor-heading"
        className="mt-9 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7 dark:border-slate-800 dark:bg-slate-900"
      >
        <h2
          id="kontak-kantor-heading"
          className="text-lg font-bold text-slate-900 dark:text-white"
        >
          Informasi Kontak &amp; Jam Layanan
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Dinas Pengendalian Penduduk dan Keluarga Berencana (Disdalduk KB) Kota Semarang.
        </p>

        <dl className="mt-6 grid gap-5 sm:grid-cols-2">
          {/* Alamat */}
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950">
            <MapPin
              className="mt-0.5 h-5 w-5 shrink-0 text-teal-700 dark:text-teal-400"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <dt className="text-xs font-bold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                Alamat Kantor
              </dt>
              <dd className="mt-1 text-sm leading-relaxed font-medium text-slate-900 dark:text-white">
                Jl. Prof. Soedarto, SH No. 116, Banyumanik, Semarang
              </dd>
            </div>
          </div>

          {/* Jam Kerja */}
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950">
            <Clock
              className="mt-0.5 h-5 w-5 shrink-0 text-teal-700 dark:text-teal-400"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <dt className="text-xs font-bold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                Jam Kerja
              </dt>
              <dd className="mt-1 space-y-1 text-sm font-medium text-slate-900 dark:text-white">
                <p>Senin sampai Kamis: 08.00 – 16.00 WIB</p>
                <p>Jumat: 07.30 – 14.00 WIB</p>
              </dd>
            </div>
          </div>

          {/* Telepon */}
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950">
            <Phone
              className="mt-0.5 h-5 w-5 shrink-0 text-teal-700 dark:text-teal-400"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <dt className="text-xs font-bold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                Telepon
              </dt>
              <dd className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold text-slate-900 dark:text-white">
                <a
                  href="tel:024747416"
                  className="text-teal-800 hover:underline dark:text-teal-300"
                >
                  (024) 747416
                </a>
                <a
                  href="tel:0247472221"
                  className="text-teal-800 hover:underline dark:text-teal-300"
                >
                  (024) 7472221
                </a>
              </dd>
            </div>
          </div>

          {/* WhatsApp Layanan PPID */}
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950">
            <MessageCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <dt className="text-xs font-bold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                WhatsApp Layanan PPID
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                <a
                  href="https://wa.me/6285175142829"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-teal-800 hover:underline dark:text-teal-300"
                >
                  <span>085175142829</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="sr-only">(buka WhatsApp di tab baru)</span>
                </a>
              </dd>
            </div>
          </div>

          {/* Email */}
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:col-span-2 dark:border-slate-800 dark:bg-slate-950">
            <Mail
              className="mt-0.5 h-5 w-5 shrink-0 text-teal-700 dark:text-teal-400"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <dt className="text-xs font-bold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                Email
              </dt>
              <dd className="mt-1 text-sm font-semibold break-all text-slate-900 dark:text-white">
                <a
                  href="mailto:disdaldukkb@gmail.com"
                  className="text-teal-800 hover:underline dark:text-teal-300"
                >
                  disdaldukkb@gmail.com
                </a>
              </dd>
            </div>
          </div>
        </dl>
      </section>
    </div>
  );
}
