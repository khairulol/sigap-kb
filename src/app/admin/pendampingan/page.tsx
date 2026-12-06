import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { listAdminPendampingan } from "@/lib/admin-data";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminPendampinganManager } from "@/components/admin/AdminPendampinganManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Data Pendampingan Keluarga",
  description: "Perbarui jumlah sasaran dan didampingi per kecamatan dan kelompok sasaran.",
};

export default async function AdminPendampinganPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/pendampingan");
  }

  const items = listAdminPendampingan();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <AdminNav username={session.username} />

      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Perbarui Data Pendampingan Keluarga
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Ubah angka <strong>Sasaran</strong> dan <strong>Didampingi</strong> per kecamatan. Jumlah
          didampingi tidak boleh negatif atau melebihi sasaran. Perubahan langsung terlihat di{" "}
          <code>/pendampingan</code>.
        </p>
      </div>

      <AdminPendampinganManager initialItems={items} />
    </div>
  );
}
