import type { Metadata } from "next";
import Link from "next/link";
import { FileSearch } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { FormPpid } from "@/components/ppid/FormPpid";

export const metadata: Metadata = {
  title: "Permohonan Informasi Publik (PPID)",
  description:
    "Ajukan permohonan informasi publik secara daring di SIGAP KB dan dapatkan nomor tiket untuk pelacakan status.",
};

export default function PpidPage() {
  return (
    <div className="overflow-x-clip">
      <PageHeader
        maxWidth="4xl"
        badge="Keterbukaan Informasi · PPID Daring"
        title="Permohonan Informasi Publik (PPID)"
        description="Isi formulir bertahap berikut untuk mengajukan permintaan data atau informasi layanan. Setelah terkirim, Anda langsung menerima nomor tiket untuk memantau perkembangan permohonan."
        actions={
          <Link href="/ppid/lacak" className="sigap-btn-secondary h-11 px-4 text-sm">
            <FileSearch className="h-4 w-4 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
            Sudah Punya Tiket? Lacak
          </Link>
        }
      />

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <FormPpid />
      </div>
    </div>
  );
}
