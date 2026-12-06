import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { listAdminPpid } from "@/lib/admin-data";
import { AdminNav } from "@/components/admin/AdminNav";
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
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <AdminNav username={session.username} />

      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Kelola Permohonan PPID
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Cari tiket, periksa rincian permohonan, dan perbarui tahap status. Perubahan langsung
          tampil di halaman pelacakan warga (/ppid/lacak).
        </p>
      </div>

      <AdminPpidManager initialItems={items} />
    </div>
  );
}
