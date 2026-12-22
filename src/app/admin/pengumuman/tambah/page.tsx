import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminPengumumanForm } from "@/components/admin/AdminPengumumanForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Tambah Pengumuman",
  description: "Formulir penambahan pengumuman atau agenda baru di panel admin.",
};

export default async function AdminPengumumanTambahPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/pengumuman/tambah");
  }

  return (
    <AdminShell username={session.username}>
      <AdminPengumumanForm mode="create" />
    </AdminShell>
  );
}
