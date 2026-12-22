import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { getAdminPengumumanById } from "@/lib/pengumuman";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminPengumumanForm } from "@/components/admin/AdminPengumumanForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Ubah Pengumuman",
  description: "Formulir pembaruan pengumuman atau agenda di panel admin.",
};

interface EditPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminPengumumanEditPage({ params }: EditPageProps) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/pengumuman");
  }

  const { id: rawId } = await params;
  const id = /^\d+$/.test(rawId) ? Number.parseInt(rawId, 10) : 0;
  const item = getAdminPengumumanById(id);

  if (!item) {
    notFound();
  }

  return (
    <AdminShell username={session.username}>
      <AdminPengumumanForm mode="edit" initialData={item} />
    </AdminShell>
  );
}
