import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-2 md:items-start">
          <div>
            <div className="flex items-center gap-3">
              <span className="inline-flex shrink-0 items-center justify-center rounded-lg bg-white px-1.5 py-1 ring-1 ring-slate-200 dark:ring-slate-700">
                <Image
                  src="/images/semarang.png"
                  alt="Logo Disdalduk KB Kota Semarang"
                  width={920}
                  height={690}
                  className="h-9 w-auto object-contain"
                />
              </span>
              <div>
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

          <div>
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
              <li>
                <Link
                  href="/pengaduan"
                  className="text-slate-600 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-300"
                >
                  Pengaduan &amp; Kontak
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          © 2026 SIGAP KB — Sistem Informasi Geografis dan Pelayanan KB Kota Semarang.
        </div>
      </div>
    </footer>
  );
}
