import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { listAdminPpid } from "@/lib/admin-data";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminPpidManager } from "@/components/admin/AdminPpidManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Kelola Permohonan PPID",
  description: "Kelola daftar permohonan PPID dan perbarui status tahapan secara terverifikasi.",
};

export default async function AdminPpidPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/ppid");
  }

  const items = listAdminPpid();

  return (
    <AdminShell username={session.username}>
      <div className="mb-6">
        <span className="inline-flex rounded-full bg-sigap-blue px-3 py-0.5 text-xs font-bold text-[#1C5D99] dark:bg-sky-950/70 dark:text-sky-300">
          Layanan Informasi Publik
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-sigap-navy sm:text-3xl dark:text-white">
          Kelola Permohonan PPID
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Cari tiket, periksa rincian permohonan, dan perbarui tahap status. Perubahan langsung
          tampil di halaman pelacakan warga (<code>/ppid/lacak</code>).
        </p>
      </div>

      <AdminPpidManager initialItems={items} />
    </AdminShell>
  );
}
