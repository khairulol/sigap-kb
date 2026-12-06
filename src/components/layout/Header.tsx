"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Menu, Search, ShieldCheck, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/pendampingan", label: "Pendampingan" },
  { href: "/ppid", label: "PPID" },
  { href: "/layanan-kb", label: "Layanan KB" },
  { href: "/admin", label: "Admin" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/cari");
    } else {
      router.push(`/cari?q=${encodeURIComponent(trimmed)}`);
    }
    setMenuOpen(false);
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      {/* Banner Prototipe */}
      <div className="bg-teal-800 px-4 py-1.5 text-center text-xs font-medium text-teal-50 dark:bg-teal-950 dark:text-teal-200">
        <span>
          Prototipe <strong>Primadona+</strong> (Data Contoh) — Bukan sistem resmi Disdalduk KB Kota Semarang.
        </span>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Logo & Nama */}
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-lg py-1 text-slate-900 dark:text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-sm font-bold text-white shadow-sm dark:bg-teal-600">
              P+
            </span>
            <span className="leading-tight">
              <span className="block text-base font-bold tracking-tight">Primadona+</span>
              <span className="hidden text-xs text-slate-600 sm:block dark:text-slate-400">
                Portal Layanan KB &amp; Keluarga Semarang
              </span>
            </span>
          </Link>

          {/* Navigasi Desktop */}
          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition ${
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
            <form
              onSubmit={handleSearch}
              role="search"
              aria-label="Pencarian layanan global"
              className="hidden items-center md:flex"
            >
              <label htmlFor="global-search-desktop" className="sr-only">
                Cari layanan, FAQ KB, atau kecamatan
              </label>
              <div className="relative">
                <input
                  id="global-search-desktop"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari layanan atau FAQ..."
                  className="h-10 w-52 rounded-lg border border-slate-300 bg-slate-50 pl-3 pr-9 text-sm text-slate-900 placeholder:text-slate-500 focus:border-teal-600 focus:bg-white lg:w-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  aria-label="Jalankan pencarian"
                  className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>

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
            <form
              onSubmit={handleSearch}
              role="search"
              aria-label="Pencarian layanan global ponsel"
              className="mb-3"
            >
              <label htmlFor="global-search-mobile" className="sr-only">
                Cari layanan, FAQ KB, atau kecamatan
              </label>
              <div className="flex gap-2">
                <input
                  id="global-search-mobile"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari layanan, FAQ KB, kecamatan..."
                  className="h-11 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
                >
                  Cari
                </button>
              </div>
            </form>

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
