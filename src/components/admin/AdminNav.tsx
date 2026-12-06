"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { BarChart3, FileSpreadsheet, FileText, LayoutDashboard, Layers, LogOut, MapPin, Megaphone } from "lucide-react";

interface AdminNavProps {
  username: string;
}

const ADMIN_LINKS = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/admin/ppid", label: "Kelola PPID", icon: FileText },
  { href: "/admin/pendampingan", label: "Data Pendampingan", icon: BarChart3 },
  { href: "/admin/faskes", label: "Faskes", icon: MapPin },
  { href: "/admin/kesenjangan", label: "Kesenjangan", icon: Layers },
  { href: "/admin/rekap", label: "Rekap", icon: FileSpreadsheet },
  { href: "/admin/pengumuman", label: "Pengumuman", icon: Megaphone },
];

export function AdminNav({ username }: AdminNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
      <nav aria-label="Navigasi panel admin" className="flex flex-wrap items-center gap-1.5">
        {ADMIN_LINKS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex h-10 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition ${
                active
                  ? "bg-teal-700 text-white dark:bg-teal-600"
                  : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3 sm:border-t-0 sm:pt-0 dark:border-slate-800">
        <span className="text-xs text-slate-600 dark:text-slate-400">
          Masuk sebagai <strong className="text-slate-900 dark:text-white">{username}</strong>
        </span>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-3.5 text-xs font-bold text-red-900 transition hover:bg-red-100 disabled:opacity-60 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200 dark:hover:bg-red-900/50"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {loggingOut ? "Keluar..." : "Keluar"}
        </button>
      </div>
    </div>
  );
}
