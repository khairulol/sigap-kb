import type { Metadata } from "next";
import Link from "next/link";
import { FileSearch, Info } from "lucide-react";
import { FormPpid } from "@/components/ppid/FormPpid";

export const metadata: Metadata = {
  title: "Permohonan Informasi Publik (PPID)",
  description:
    "Ajukan permohonan informasi publik secara daring di prototipe Primadona+ dan dapatkan nomor tiket untuk pelacakan status.",
};

export default function PpidPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Permohonan Informasi Publik (PPID)
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
            Isi formulir berikut untuk mengajukan permintaan data atau informasi layanan. Anda akan
            langsung menerima nomor tiket untuk memantau perkembangan permohonan.
          </p>
        </div>

        <Link
          href="/ppid/lacak"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          <FileSearch className="h-4 w-4" aria-hidden="true" />
          Sudah Punya Tiket? Lacak
        </Link>
      </div>

      <div
        role="note"
        className="mt-5 flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs leading-relaxed text-sky-950 sm:text-sm dark:border-sky-800/80 dark:bg-sky-950/40 dark:text-sky-100"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700 dark:text-sky-300" aria-hidden="true" />
        <p>
          <strong>Prototipe Data Contoh:</strong> Mohon gunakan data simulasi saat menguji formulir
          ini. Sistem tidak pernah menyimpan NIK Anda di database, log, maupun respons mana pun.
        </p>
      </div>

      <div className="mt-6">
        <FormPpid />
      </div>
    </div>
  );
}
