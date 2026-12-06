"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, ShieldCheck, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { GlobalSearch } from "./GlobalSearch";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/pendampingan", label: "Pendampingan" },
  { href: "/ppid", label: "PPID" },
  { href: "/layanan-kb", label: "Layanan KB" },
  { href: "/faskes", label: "Faskes" },
  { href: "/admin", label: "Admin" },
];

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      {/* Banner Prototipe */}
      <div className="bg-teal-800 px-4 py-1.5 text-center text-xs font-medium text-teal-50 dark:bg-teal-950 dark:text-teal-200">
        <span>
          Prototipe <strong>SIGAP KB</strong> — Data Faskes: <strong>ASLI</strong> · Data Lainnya:{" "}
          <strong>CONTOH</strong> · Belum disahkan resmi oleh Disdalduk KB Kota Semarang.
        </span>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-2 sm:gap-3">
          {/* Logo & Nama */}
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5 rounded-lg py-1 text-slate-900 dark:text-white"
          >
            <span className="flex h-10 shrink-0 items-center justify-center rounded-lg bg-white px-1.5 py-1 ring-1 ring-slate-200 dark:ring-slate-700">
              <Image
                src="/images/semarang.png"
                alt="Logo Disdalduk KB Kota Semarang"
                width={920}
                height={690}
                priority
                className="h-8 w-auto object-contain"
              />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-base font-bold tracking-tight">SIGAP KB</span>
              <span className="hidden text-xs text-slate-600 xl:block dark:text-slate-400">
                Sistem Informasi Geografis &amp; Pelayanan KB
              </span>
            </span>
          </Link>

          {/* Navigasi Desktop */}
          <nav aria-label="Navigasi utama" className="hidden items-center gap-0.5 lg:flex xl:gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-sm font-medium transition xl:px-3 ${
                    active
                      ? "bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-300"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                  }`}
                >
                  {item.href === "/admin" && (
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Pencarian Global + Theme Toggle + Tombol Menu Ponsel */}
          <div className="flex items-center gap-2">
            <div className="hidden md:block">
              <GlobalSearch variant="desktop" />
            </div>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Menu Navigasi Ponsel */}
        {menuOpen && (
          <div
            id="mobile-navigation"
            className="border-t border-slate-200 py-4 lg:hidden dark:border-slate-800"
          >
            <div className="mb-3">
              <GlobalSearch variant="mobile" onNavigate={() => setMenuOpen(false)} />
            </div>

            <nav aria-label="Navigasi utama ponsel" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium ${
                      active
                        ? "bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-300"
                        : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    {item.href === "/admin" && (
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    )}
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
