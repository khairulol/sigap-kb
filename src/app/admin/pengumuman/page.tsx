import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { getAdminPengumumanList } from "@/lib/pengumuman";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminPengumumanManager } from "@/components/admin/AdminPengumumanManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Kelola Pengumuman & Agenda",
  description: "Kelola daftar pengumuman, agenda kegiatan, dan status penerbitan di panel admin.",
};

export default async function AdminPengumumanPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/pengumuman");
  }

  const items = getAdminPengumumanList();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <AdminNav username={session.username} />
      <AdminPengumumanManager initialItems={items} />
    </div>
  );
}
