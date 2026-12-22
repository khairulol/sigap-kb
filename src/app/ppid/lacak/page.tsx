import type { Metadata } from "next";
import Link from "next/link";
import { FilePlus2, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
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
    <div className="overflow-x-clip">
      <PageHeader
        maxWidth="4xl"
        badge="Pelacakan Tiket · PPID SIGAP KB"
        title="Lacak Status Permohonan PPID"
        description="Masukkan nomor tiket yang Anda terima saat mengajukan permohonan untuk melihat tahapan proses terbaru secara transparan."
        actions={
          <Link href="/ppid" className="sigap-btn-primary h-11 px-4 text-sm">
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            Ajukan Permohonan Baru
          </Link>
        }
      />

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <div
          role="note"
          className="flex items-start gap-3 rounded-2xl border border-sigap-teal/25 bg-sigap-mint/65 px-4 py-3.5 text-xs leading-relaxed text-sigap-navy sm:text-sm dark:border-teal-800/80 dark:bg-teal-950/40 dark:text-teal-100"
        >
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-sigap-teal dark:text-teal-300"
            aria-hidden="true"
          />
          <p>
            <strong>Privasi Terjaga:</strong> Halaman pelacakan tidak menampilkan nama, email,
            nomor HP, alamat, maupun NIK pemohon. Percobaan pelacakan berulang juga dibatasi demi
            keamanan.
          </p>
        </div>

        <div className="mt-6">
          <LacakTiketClient initialTiket={initialTiket} />
        </div>
      </div>
    </div>
  );
}
