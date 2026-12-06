import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { LacakTiketClient } from "@/components/ppid/LacakTiketClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lacak Status Tiket PPID",
  description:
    "Pantau status permohonan informasi publik (PPID) secara aman menggunakan nomor tiket tanpa menampilkan data pribadi pemohon.",
};

interface LacakPageProps {
  searchParams: Promise<{ tiket?: string }>;
}

export default async function LacakPpidPage({ searchParams }: LacakPageProps) {
  const params = await searchParams;
  const initialTiket = typeof params.tiket === "string" ? params.tiket : "";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Lacak Status Permohonan PPID
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
          Masukkan nomor tiket yang Anda terima saat mengajukan permohonan untuk melihat tahapan
          proses terbaru.
        </p>
      </div>

      <div
        role="note"
        className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-relaxed text-emerald-950 sm:text-sm dark:border-emerald-800/80 dark:bg-emerald-950/40 dark:text-emerald-100"
      >
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-300"
          aria-hidden="true"
        />
        <p>
          <strong>Privasi Terjaga:</strong> Halaman pelacakan tidak menampilkan nama, email, nomor
          HP, alamat, maupun NIK pemohon. Percobaan pelacakan berulang juga dibatasi demi keamanan.
        </p>
      </div>

      <div className="mt-6">
        <LacakTiketClient initialTiket={initialTiket} />
      </div>
    </div>
  );
}
