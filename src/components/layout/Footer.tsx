import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="text-base font-bold text-slate-900 dark:text-white">
              Primadona+
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Prototipe pembaruan Portal Disdalduk KB Kota Semarang untuk memudahkan warga
              mengakses data pendampingan keluarga, permohonan PPID, serta informasi layanan KB.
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
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Catatan Prototipe &amp; Privasi
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Aplikasi ini adalah prototipe akademik dengan data contoh dan bukan sistem resmi
              Pemerintah Kota Semarang. Sistem tidak meminta maupun menyimpan NIK pemohon.
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          © 2026 Prototipe Primadona+ (Proyek Capstone). Data yang ditampilkan bersifat simulasi.
        </div>
      </div>
    </footer>
  );
}
