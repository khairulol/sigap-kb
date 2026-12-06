import Image from "next/image";
import Link from "next/link";
import { ExternalLink, MapPin } from "lucide-react";

const MAPS_EMBED_URL =
  "https://www.google.com/maps?q=-7.0528966,110.4255167&output=embed";
const MAPS_LINK_URL =
  "https://www.google.com/maps/search/?api=1&query=-7.0528966,110.4255167";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Kolom 1: Logo & Nama */}
          <div className="min-w-0 lg:col-span-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex shrink-0 items-center justify-center rounded-lg bg-white px-1.5 py-1 ring-1 ring-slate-200 dark:ring-slate-700">
                <Image
                  src="/images/logopemkot.png"
                  alt="Logo Disdalduk KB Kota Semarang"
                  width={1600}
                  height={1200}
                  className="h-9 w-auto object-contain"
                />
              </span>
              <div className="min-w-0">
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  SIGAP KB
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Sistem Informasi Geografis dan Pelayanan KB
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Pembaruan antarmuka layanan Portal Disdalduk KB Kota Semarang untuk memudahkan warga
              mengakses peta faskes KB, data pendampingan keluarga, permohonan PPID, dan panduan KB.
            </p>
          </div>

          {/* Kolom 2: Tautan Navigasi */}
          <div className="min-w-0 lg:col-span-3">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Layanan Utama
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/pendampingan"
                  className="text-slate-600 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-300"
                >
                  Dasbor Pendampingan Keluarga (TPK)
                </Link>
              </li>
              <li>
                <Link
                  href="/ppid"
                  className="text-slate-600 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-300"
                >
                  Permohonan Informasi Publik (PPID)
                </Link>
              </li>
              <li>
                <Link
                  href="/ppid/lacak"
                  className="text-slate-600 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-300"
                >
                  Lacak Status Tiket PPID
                </Link>
              </li>
              <li>
                <Link
                  href="/layanan-kb"
                  className="text-slate-600 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-300"
                >
                  FAQ Layanan KB &amp; Cek Syarat MOP/MOW
                </Link>
              </li>
              <li>
                <Link
                  href="/faskes"
                  className="text-slate-600 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-300"
                >
                  Peta Fasilitas Kesehatan (Faskes) KB
                </Link>
              </li>
              <li>
                <Link
                  href="/pengumuman"
                  className="text-slate-600 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-300"
                >
                  Pengumuman &amp; Agenda
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 3: Alamat Dinas & Peta Lokasi */}
          <div className="min-w-0 lg:col-span-5">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Alamat Kantor
            </p>
            <address className="mt-2 flex items-start gap-2 text-sm leading-relaxed not-italic text-slate-700 dark:text-slate-300">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400"
                aria-hidden="true"
              />
              <span>
                <strong className="block font-semibold text-slate-900 dark:text-white">
                  Disdalduk KB Kota Semarang
                </strong>
                Jl. Prof. Soedarto, SH No. 116, Banyumanik, Semarang
              </span>
            </address>

            <div className="mt-3 h-[220px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
              <iframe
                src={MAPS_EMBED_URL}
                title="Lokasi kantor Disdalduk KB Kota Semarang di Google Maps"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="block h-[220px] w-full border-0"
              />
            </div>

            <div className="mt-3">
              <a
                href={MAPS_LINK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-900 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <span>Buka di Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          © 2026 SIGAP KB — Sistem Informasi Geografis dan Pelayanan KB Kota Semarang.
        </div>
      </div>
    </footer>
  );
}
