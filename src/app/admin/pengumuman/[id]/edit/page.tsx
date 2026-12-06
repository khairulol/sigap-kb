import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { getAdminPengumumanById } from "@/lib/pengumuman";
import { AdminNav } from "@/components/admin/AdminNav";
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
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <AdminNav username={session.username} />
      <AdminPengumumanForm mode="edit" initialData={item} />
    </div>
  );
}
