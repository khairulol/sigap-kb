import Image from "next/image";
import Link from "next/link";
import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";

const MAPS_EMBED_URL =
  "https://www.google.com/maps?q=-7.0528966,110.4255167&output=embed";
const MAPS_LINK_URL =
  "https://www.google.com/maps/search/?api=1&query=-7.0528966,110.4255167";

const OFFICE_EMAIL = "disdaldukkb@gmail.com";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200/90 bg-white dark:border-slate-800/90 dark:bg-[#0E1822]">
      <div
        aria-hidden="true"
        className="h-0.5 w-full bg-gradient-to-r from-sigap-teal/70 via-sigap-mint to-sigap-blue dark:from-teal-600/60 dark:via-teal-950 dark:to-slate-900"
      />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Kolom 1: Logo, Deskripsi & Kontak Layanan */}
          <div className="min-w-0 lg:col-span-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white px-2 py-1.5 shadow-2xs ring-1 ring-slate-200 dark:ring-slate-700">
                <Image
                  src="/images/logopemkot.png"
                  alt="Logo Disdalduk KB Kota Semarang"
                  width={1600}
                  height={1200}
                  className="h-9 w-auto object-contain"
                />
              </span>
              <div className="min-w-0">
                <p className="text-base font-extrabold tracking-tight text-sigap-navy dark:text-white">
                  SIGAP KB
                </p>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Sistem Informasi Geografis dan Pelayanan KB
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Portal layanan digital Disdalduk KB Kota Semarang untuk memudahkan warga mengakses
              peta faskes KB, capaian pendampingan keluarga, permohonan PPID, dan panduan layanan
              KB secara transparan.
            </p>

            {/* Kontak & Jam Kerja Resmi */}
            <ul className="mt-4 space-y-2 border-t border-slate-200/80 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <li className="flex items-center gap-2">
                <Phone
                  className="h-3.5 w-3.5 shrink-0 text-sigap-teal dark:text-teal-400"
                  aria-hidden="true"
                />
                <span className="font-medium">
                  <a
                    href="tel:+6224747416"
                    className="transition hover:text-sigap-teal dark:hover:text-teal-300"
                  >
                    (024) 747416
                  </a>
                  {" / "}
                  <a
                    href="tel:+62247472221"
                    className="transition hover:text-sigap-teal dark:hover:text-teal-300"
                  >
                    (024) 7472221
                  </a>
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Mail
                  className="h-3.5 w-3.5 shrink-0 text-sigap-teal dark:text-teal-400"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${OFFICE_EMAIL}`}
                  className="truncate font-medium transition hover:text-sigap-teal dark:hover:text-teal-300"
                >
                  {OFFICE_EMAIL}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Clock
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sigap-teal dark:text-teal-400"
                  aria-hidden="true"
                />
                <span>
                  Senin–Kamis 08.00–16.00 WIB · Jumat 07.30–14.00 WIB
                </span>
              </li>
            </ul>
          </div>

          {/* Kolom 2: Tautan Navigasi */}
          <div className="min-w-0 lg:col-span-3">
            <p className="text-sm font-bold tracking-tight text-sigap-navy dark:text-white">
              Layanan Utama
            </p>
            <ul className="mt-3.5 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/pendampingan"
                  className="text-slate-600 transition hover:text-sigap-teal dark:text-slate-400 dark:hover:text-teal-300"
                >
                  Dasbor Pendampingan Keluarga (TPK)
                </Link>
              </li>
              <li>
                <Link
                  href="/ppid"
                  className="text-slate-600 transition hover:text-sigap-teal dark:text-slate-400 dark:hover:text-teal-300"
                >
                  Permohonan Informasi Publik (PPID)
                </Link>
              </li>
              <li>
                <Link
                  href="/ppid/lacak"
                  className="text-slate-600 transition hover:text-sigap-teal dark:text-slate-400 dark:hover:text-teal-300"
                >
                  Lacak Status Tiket PPID
                </Link>
              </li>
              <li>
                <Link
                  href="/layanan-kb"
                  className="text-slate-600 transition hover:text-sigap-teal dark:text-slate-400 dark:hover:text-teal-300"
                >
                  FAQ Layanan KB
                </Link>
              </li>
              <li>
                <Link
                  href="/layanan-kb/cek-syarat"
                  className="text-slate-600 transition hover:text-sigap-teal dark:text-slate-400 dark:hover:text-teal-300"
                >
                  Cek Syarat MOP/MOW
                </Link>
              </li>
              <li>
                <Link
                  href="/faskes"
                  className="text-slate-600 transition hover:text-sigap-teal dark:text-slate-400 dark:hover:text-teal-300"
                >
                  Peta Fasilitas Kesehatan (Faskes) KB
                </Link>
              </li>
              <li>
                <Link
                  href="/pengumuman"
                  className="text-slate-600 transition hover:text-sigap-teal dark:text-slate-400 dark:hover:text-teal-300"
                >
                  Pengumuman &amp; Agenda
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 3: Alamat Dinas & Peta Lokasi */}
          <div className="min-w-0 lg:col-span-5">
            <p className="text-sm font-bold tracking-tight text-sigap-navy dark:text-white">
              Alamat Kantor
            </p>
            <address className="mt-2.5 flex items-start gap-2.5 text-sm leading-relaxed not-italic text-slate-700 dark:text-slate-300">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-sigap-teal dark:text-teal-400"
                aria-hidden="true"
              />
              <span>
                <strong className="block font-semibold text-sigap-navy dark:text-white">
                  Disdalduk KB Kota Semarang
                </strong>
                Jl. Prof. Soedarto No. 116, Banyumanik, Semarang
              </span>
            </address>

            <div className="mt-3.5 h-[180px] w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <iframe
                src={MAPS_EMBED_URL}
                title="Lokasi kantor Disdalduk KB Kota Semarang di Google Maps"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="block h-[180px] w-full border-0"
              />
            </div>

            <div className="mt-3">
              <a
                href={MAPS_LINK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="sigap-btn-secondary h-10 px-3.5 text-xs"
              >
                <span>Buka di Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:text-slate-400">
          <p>© 2026 SIGAP KB — Sistem Informasi Geografis dan Pelayanan KB Kota Semarang.</p>
          <p>Dinas Pengendalian Penduduk dan Keluarga Berencana Kota Semarang</p>
        </div>
      </div>
    </footer>
  );
}