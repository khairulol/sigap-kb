import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { listAdminPendampingan } from "@/lib/admin-data";
import { AdminShell } from "@/components/admin/AdminShell";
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
    <AdminShell username={session.username}>
      <div className="mb-6">
        <span className="inline-flex rounded-full bg-sigap-mint px-3 py-0.5 text-xs font-bold text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
          Tim Pendamping Keluarga (TPK)
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-sigap-navy sm:text-3xl dark:text-white">
          Perbarui Data Pendampingan Keluarga
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Ubah angka <strong>Sasaran</strong> dan <strong>Didampingi</strong> per kecamatan. Jumlah
          didampingi tidak boleh negatif atau melebihi sasaran. Perubahan langsung terlihat di{" "}
          <code>/pendampingan</code>.
        </p>
      </div>

      <AdminPendampinganManager initialItems={items} />
    </AdminShell>
  );
}
