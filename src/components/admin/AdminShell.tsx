"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  BarChart3,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  Layers,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  X,
} from "lucide-react";

interface AdminShellProps {
  username: string;
  children: ReactNode;
}

const ADMIN_MENU_ITEMS = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/admin/ppid", label: "Kelola PPID", icon: FileText },
  { href: "/admin/pendampingan", label: "Pendampingan", icon: BarChart3 },
  { href: "/admin/faskes", label: "Faskes", icon: MapPin },
  { href: "/admin/kesenjangan", label: "Kesenjangan Wilayah", icon: Layers },
  { href: "/admin/rekap", label: "Rekapitulasi", icon: FileSpreadsheet },
  { href: "/admin/pengumuman", label: "Pengumuman", icon: Megaphone },
] as const;

const SIDEBAR_STORAGE_KEY = "sigap-admin-sidebar-collapsed";

function getInitials(username: string): string {
  const clean = username.trim();
  if (!clean) return "AD";
  const parts = clean.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

export function AdminShell({ username, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    try {
      const savedCollapsed = localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (savedCollapsed === "true") {
        setCollapsed(true);
      }
      setDarkMode(document.documentElement.classList.contains("dark"));
    } catch {
      // Abaikan bila localStorage tidak tersedia
    }
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen]);

  function isActiveLink(href: string): boolean {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function handleToggleCollapse() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Abaikan
      }
      return next;
    });
  }

  function handleToggleTheme() {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem("primadona-theme", nextDark ? "dark" : "light");
    } catch {
      // Abaikan
    }
  }

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  const activeItem =
    ADMIN_MENU_ITEMS.find((item) => isActiveLink(item.href)) ?? ADMIN_MENU_ITEMS[0];
  const initials = getInitials(username);

  const renderSidebarContent = (isCollapsedView: boolean, isMobileDrawer: boolean) => (
    <div className="flex h-full flex-col justify-between">
      {/* Bagian Atas: Identitas Portal Admin & Menu Navigasi */}
      <div>
        {/* Garis aksen atas */}
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-r from-sigap-teal via-[#0B9B8C] to-sigap-navy"
        />

        <div
          className={`flex items-center border-b border-slate-200/80 px-3.5 py-4 dark:border-slate-800 ${
            isCollapsedView ? "justify-center" : "justify-between gap-2"
          }`}
        >
          {!isCollapsedView && (
            <Link href="/admin" className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-2xs ring-1 ring-slate-200 dark:ring-slate-700">
                <Image
                  src="/images/logopemkot.png"
                  alt="Logo Disdalduk KB Kota Semarang"
                  width={1600}
                  height={1200}
                  className="h-6 w-auto object-contain"
                />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold tracking-tight text-sigap-navy dark:text-white">
                  SIGAP KB Admin
                </p>
                <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Disdalduk KB Semarang
                </p>
              </div>
            </Link>
          )}

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Tutup menu admin"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleToggleCollapse}
              aria-label={isCollapsedView ? "Perluas sidebar admin" : "Ciutkan sidebar admin"}
              title={isCollapsedView ? "Perluas sidebar" : "Ciutkan sidebar"}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/90 bg-sigap-bg text-slate-600 transition hover:border-sigap-teal/40 hover:bg-sigap-mint/45 hover:text-sigap-teal dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {isCollapsedView ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        {/* Navigasi Menu */}
        <nav aria-label="Menu utama administrator" className="space-y-1 p-3">
          {!isCollapsedView && (
            <p className="px-3 pb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase dark:text-slate-500">
              Menu Pengelolaan
            </p>
          )}

          {ADMIN_MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActiveLink(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  if (isMobileDrawer) setDrawerOpen(false);
                }}
                aria-current={active ? "page" : undefined}
                title={isCollapsedView ? item.label : undefined}
                className={`group relative flex h-11 items-center rounded-xl text-sm font-semibold transition-all duration-150 ${
                  isCollapsedView ? "justify-center px-0" : "gap-3 px-3.5"
                } ${
                  active
                    ? "bg-sigap-mint text-sigap-teal shadow-2xs dark:bg-teal-950/80 dark:text-teal-300"
                    : "text-slate-700 hover:bg-slate-100/90 hover:text-sigap-navy dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white"
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-sigap-teal dark:bg-teal-400"
                  />
                )}
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active
                      ? "text-sigap-teal dark:text-teal-300"
                      : "text-slate-500 group-hover:text-sigap-teal dark:text-slate-400 dark:group-hover:text-teal-300"
                  }`}
                  aria-hidden="true"
                />
                {!isCollapsedView && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bagian Bawah Sidebar: Profil, Portal Publik, Pengaturan, Logout */}
      <div className="space-y-2 border-t border-slate-200/80 p-3 dark:border-slate-800">
        {/* Profil Administrator */}
        <div
          className={`flex items-center rounded-xl bg-sigap-bg/85 p-2.5 dark:bg-slate-900/80 ${
            isCollapsedView ? "justify-center" : "gap-2.5"
          }`}
          title={isCollapsedView ? `Administrator: ${username}` : undefined}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sigap-navy text-xs font-extrabold text-white dark:bg-teal-700">
            {initials}
          </span>
          {!isCollapsedView && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-extrabold text-sigap-navy dark:text-white">
                {username}
              </p>
              <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Administrator
              </p>
            </div>
          )}
        </div>

        {/* Tautan Cepat ke Portal Publik */}
        <Link
          href="/"
          title={isCollapsedView ? "Lihat Portal Publik" : undefined}
          className={`flex h-10 w-full items-center rounded-xl border border-slate-200/90 bg-white text-xs font-semibold text-sigap-navy transition hover:border-sigap-teal/40 hover:bg-sigap-mint/30 hover:text-sigap-teal dark:border-slate-800 dark:bg-[#111C26] dark:text-slate-200 dark:hover:bg-slate-800 ${
            isCollapsedView ? "justify-center px-0" : "gap-2.5 px-3"
          }`}
        >
          <ExternalLink className="h-4 w-4 shrink-0 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
          {!isCollapsedView && <span className="truncate">Portal Publik</span>}
        </Link>

        {/* Pengaturan Tampilan (Mode Gelap / Terang) */}
        <button
          type="button"
          onClick={handleToggleTheme}
          title={darkMode ? "Beralih ke Mode Terang" : "Beralih ke Mode Gelap"}
          aria-label={darkMode ? "Beralih ke Mode Terang" : "Beralih ke Mode Gelap"}
          className={`flex h-10 w-full items-center rounded-xl border border-slate-200/90 bg-white text-xs font-semibold text-slate-700 transition hover:border-sigap-teal/40 hover:bg-sigap-mint/30 hover:text-sigap-navy dark:border-slate-800 dark:bg-[#111C26] dark:text-slate-300 dark:hover:bg-slate-800 ${
            isCollapsedView ? "justify-center px-0" : "gap-2.5 px-3"
          }`}
        >
          {darkMode ? (
            <Sun className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 shrink-0 text-sigap-navy dark:text-slate-300" aria-hidden="true" />
          )}
          {!isCollapsedView && (
            <span className="truncate">
              {darkMode ? "Mode Terang" : "Mode Gelap"}
            </span>
          )}
        </button>

        {/* Tombol Keluar (Logout) */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          title={isCollapsedView ? "Keluar dari Panel Admin" : undefined}
          aria-label="Keluar dari Panel Admin"
          className={`flex h-10 w-full items-center rounded-xl border border-red-200 bg-red-50 text-xs font-bold text-red-900 transition hover:bg-red-100 disabled:opacity-60 dark:border-red-900/80 dark:bg-red-950/45 dark:text-red-200 dark:hover:bg-red-900/50 ${
            isCollapsedView ? "justify-center px-0" : "gap-2.5 px-3"
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!isCollapsedView && (
            <span className="truncate">{loggingOut ? "Keluar..." : "Keluar"}</span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-sigap-bg dark:bg-[#0B131B]">
      {/* Bar Navigasi Admin Mobile & Tablet (< lg) */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md lg:hidden dark:border-slate-800 dark:bg-[#0E1822]/95">
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-r from-sigap-teal via-[#0B9B8C] to-sigap-navy"
        />
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka sidebar navigasi admin"
              aria-expanded={drawerOpen}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-300/90 bg-white text-sigap-navy transition hover:border-sigap-teal hover:bg-sigap-mint/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-wide text-sigap-teal uppercase dark:text-teal-400">
                SIGAP KB Admin
              </p>
              <p className="truncate text-sm font-extrabold text-sigap-navy dark:text-white">
                {activeItem.label}
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-sigap-mint/70 px-2.5 py-1 text-xs font-bold text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
            {username}
          </span>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi administrator"
        >
          <div
            className="fixed inset-0 bg-sigap-navy/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0E1822]">
            {renderSidebarContent(false, true)}
          </aside>
        </div>
      )}

      {/* Tata Letak Desktop Full-Screen: Sidebar Kiri + Workspace Utama */}
      <div className="flex min-h-screen w-full items-start">
        <aside
          aria-label="Sidebar administrator"
          className={`sticky top-0 hidden h-screen shrink-0 border-r border-slate-200/90 bg-white transition-[width] duration-200 lg:block dark:border-slate-800 dark:bg-[#0E1822] ${
            collapsed ? "w-[76px]" : "w-64"
          }`}
        >
          {renderSidebarContent(collapsed, false)}
        </aside>

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          {/* Topbar Workspace Desktop */}
          <header className="sticky top-0 z-20 hidden h-16 items-center justify-between gap-4 border-b border-slate-200/85 bg-white/90 px-6 backdrop-blur-md lg:flex lg:px-8 dark:border-slate-800 dark:bg-[#0E1822]/90">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Portal Administrator</span>
              <span aria-hidden="true">/</span>
              <span className="font-extrabold text-sigap-navy dark:text-white">
                {activeItem.label}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200/90 bg-sigap-bg px-3 text-xs font-semibold text-sigap-navy transition hover:border-sigap-teal/40 hover:bg-sigap-mint/40 hover:text-sigap-teal dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Lihat Portal Publik
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <span className="inline-flex h-9 items-center gap-2 rounded-xl bg-sigap-mint/70 px-3 text-xs font-bold text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
                <span className="h-2 w-2 rounded-full bg-sigap-teal dark:bg-teal-400" aria-hidden="true" />
                {username}
              </span>
            </div>
          </header>

          {/* Konten Utama */}
          <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto max-w-6xl">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
