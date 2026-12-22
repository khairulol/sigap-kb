import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  FileText,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { getAdminSession } from "@/lib/admin-auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portal Administrator — Masuk",
  description: "Gerbang masuk resmi Portal Administrator SIGAP KB Kota Semarang.",
};

interface AdminLoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const params = await searchParams;
  const nextPath = typeof params.next === "string" ? params.next : "/admin";

  return (
    <div className="flex min-h-screen flex-col bg-sigap-bg lg:flex-row dark:bg-[#0B131B]">
      {/* Kolom Kiri: Panel Identitas Portal Administrator Instansi Pemerintah */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-sigap-navy via-[#143745] to-sigap-teal p-10 text-white lg:flex lg:w-[46%] xl:w-[44%] xl:p-12">
        {/* Aksen geometris halus */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.09]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #FFFFFF 1px, transparent 0)",
            backgroundSize: "26px 26px",
          }}
        />

        {/* Brand Header */}
        <div className="relative flex items-center gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5 shadow-sm">
            <Image
              src="/images/logopemkot.png"
              alt="Logo Disdalduk KB Kota Semarang"
              width={1600}
              height={1200}
              priority
              className="h-9 w-auto object-contain"
            />
          </span>
          <div>
            <p className="text-lg font-extrabold tracking-tight">SIGAP KB</p>
            <p className="text-xs font-medium text-sigap-mint/90">
              Portal Administrator · Kota Semarang
            </p>
          </div>
        </div>

        {/* Konten Utama Gerbang Portal */}
        <div className="relative my-auto py-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-sigap-mint backdrop-blur-xs">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Sistem Informasi Geografis &amp; Pelayanan KB
          </span>

          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight xl:text-4xl">
            Portal Administratif Terpadu Disdalduk KB
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-100/90 xl:text-base">
            Kelola data pendampingan keluarga 16 kecamatan, verifikasi permohonan informasi publik
            (PPID), inventaris fasilitas kesehatan KB, serta pengumuman layanan warga dalam satu
            dasbor terproteksi.
          </p>

          <ul className="mt-8 space-y-3.5 text-sm">
            <li className="flex items-start gap-3 rounded-xl bg-white/10 p-3.5 backdrop-blur-xs">
              <BarChart3 className="mt-0.5 h-5 w-5 shrink-0 text-sigap-mint" aria-hidden="true" />
              <div>
                <p className="font-bold">Pemantauan Pendampingan TPK</p>
                <p className="text-xs text-slate-200/90">
                  Evaluasi capaian 4 kelompok sasaran dan deteksi dini wilayah di bawah 70%.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-xl bg-white/10 p-3.5 backdrop-blur-xs">
              <FileText className="mt-0.5 h-5 w-5 shrink-0 text-sigap-mint" aria-hidden="true" />
              <div>
                <p className="font-bold">Tindak Lanjut Tiket PPID</p>
                <p className="text-xs text-slate-200/90">
                  Verifikasi berjenjang, riwayat proses transparan, serta ekspor rekapitulasi CSV.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-xl bg-white/10 p-3.5 backdrop-blur-xs">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-sigap-mint" aria-hidden="true" />
              <div>
                <p className="font-bold">Manajemen Faskes &amp; Kesenjangan Wilayah</p>
                <p className="text-xs text-slate-200/90">
                  Pembaruan koordinat peta, 14 perlengkapan KB, dan pemetaan kesenjangan layanan.
                </p>
              </div>
            </li>
          </ul>
        </div>

        {/* Footer Panel Kiri */}
        <div className="relative flex items-center justify-between border-t border-white/15 pt-5 text-xs text-slate-200/85">
          <span>Disdalduk KB Kota Semarang</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-white transition hover:text-sigap-mint"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Portal Publik
          </Link>
        </div>
      </aside>

      {/* Kolom Kanan: Formulir Masuk Administrator */}
      <div className="flex flex-1 flex-col justify-between px-4 py-6 sm:px-8 lg:px-12">
        {/* Topbar Kanan */}
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-semibold text-sigap-navy shadow-2xs transition hover:border-sigap-teal/40 hover:bg-sigap-mint/35 dark:border-slate-800 dark:bg-[#111C26] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
            Kembali ke Portal Publik
          </Link>

          <ThemeToggle />
        </div>

        {/* Kontainer Form Login */}
        <div className="mx-auto my-8 w-full max-w-md">
          {/* Header Brand khusus layar < lg */}
          <div className="mb-6 flex flex-col items-center text-center lg:hidden">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white p-2 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
              <Image
                src="/images/logopemkot.png"
                alt="Logo Disdalduk KB Kota Semarang"
                width={1600}
                height={1200}
                priority
                className="h-10 w-auto object-contain"
              />
            </span>
            <p className="mt-3 text-lg font-extrabold text-sigap-navy dark:text-white">
              Portal Administrator SIGAP KB
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Disdalduk KB Kota Semarang
            </p>
          </div>

          <AdminLoginForm nextPath={nextPath} />

          <p className="mt-5 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Akses ini dikhususkan bagi administrator berwenang. Sesi dilindungi cookie terenkripsi
            berbasis HTTP-only.
          </p>
        </div>

        {/* Footer Kanan */}
        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          © 2026 SIGAP KB — Dinas Pengendalian Penduduk dan Keluarga Berencana Kota Semarang
        </p>
      </div>
    </div>
  );
}
