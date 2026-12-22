import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { getAdminFaskesById } from "@/lib/admin-faskes";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminFaskesForm } from "@/components/admin/AdminFaskesForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Ubah Faskes KB",
  description:
    "Perbarui data fasilitas kesehatan KB, koordinat, 14 perlengkapan, dan lihat riwayat perubahan.",
};

interface EditFaskesPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminFaskesEditPage({ params }: EditFaskesPageProps) {
  const session = await getAdminSession();
  const { id: rawId } = await params;

  if (!session) {
    redirect(`/admin/login?next=/admin/faskes/${encodeURIComponent(rawId)}/edit`);
  }

  if (!/^\d+$/.test(rawId)) {
    notFound();
  }

  const detail = getAdminFaskesById(Number.parseInt(rawId, 10));
  if (!detail) {
    notFound();
  }

  return (
    <AdminShell username={session.username}>
      <AdminFaskesForm mode="ubah" initialData={detail} />
    </AdminShell>
  );
}
