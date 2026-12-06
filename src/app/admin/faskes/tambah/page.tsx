import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminFaskesForm } from "@/components/admin/AdminFaskesForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Tambah Faskes KB",
  description: "Tambahkan fasilitas kesehatan KB baru beserta koordinat dan 14 perlengkapan KB.",
};

export default async function AdminFaskesTambahPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/faskes/tambah");
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <AdminNav username={session.username} />
      <AdminFaskesForm mode="tambah" />
    </div>
  );
}
