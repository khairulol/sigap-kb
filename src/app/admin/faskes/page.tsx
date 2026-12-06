import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { listAdminFaskes } from "@/lib/admin-faskes";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminFaskesList } from "@/components/admin/AdminFaskesList";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Kelola Faskes KB",
  description: "Tambah, ubah, dan nonaktifkan fasilitas kesehatan KB beserta 14 perlengkapannya.",
};

export default async function AdminFaskesPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/faskes");
  }

  const items = listAdminFaskes();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <AdminNav username={session.username} />
      <AdminFaskesList initialItems={items} />
    </div>
  );
}
