"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ExternalLink, Menu, ShieldCheck, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { GlobalSearch } from "./GlobalSearch";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/pendampingan", label: "Pendampingan" },
  { href: "/ppid", label: "PPID" },
  { href: "/layanan-kb", label: "Layanan KB" },
  { href: "/faskes", label: "Faskes" },
  { href: "/pengumuman", label: "Pengumuman" },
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
    <header className="sticky top-0 z-40 border-b border-slate-200/85 bg-white/95 shadow-[0_1px_12px_-6px_rgba(23,43,58,0.12)] backdrop-blur-md dark:border-slate-800/90 dark:bg-[#0B131B]/95">
      {/* Garis aksen identitas portal pelayanan publik */}
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-sigap-teal via-[#0B9B8C] to-sigap-navy dark:from-teal-500 dark:via-teal-400 dark:to-sky-700"
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-2 sm:gap-3">
          {/* Logo & Nama */}
          <Link
            href="/"
            className="flex min-w-0 shrink-0 items-center gap-2.5 rounded-xl py-1 text-sigap-navy transition hover:opacity-90 dark:text-white"
          >
            <span className="flex h-10 shrink-0 items-center justify-center rounded-xl bg-white px-1.5 py-1 shadow-2xs ring-1 ring-slate-200/90 dark:ring-slate-700">
              <Image
                src="/images/logopemkot.png"
                alt="Logo Disdalduk KB Kota Semarang"
                width={1600}
                height={1200}
                priority
                className="h-8 w-auto object-contain"
              />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-base font-extrabold tracking-tight text-sigap-navy dark:text-white">
                SIGAP KB
              </span>
              <span className="hidden whitespace-nowrap text-[11px] font-medium text-slate-600 xl:block dark:text-slate-400">
                Disdalduk KB Semarang
              </span>
            </span>
          </Link>

          {/* Navigasi Desktop */}
          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              const isAdmin = item.href === "/admin";

              if (isAdmin) {
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Buka Portal Admin SIGAP KB di tab baru"
                    className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300/90 bg-white px-3 text-sm font-semibold text-slate-700 transition-all duration-150 hover:border-sigap-teal/50 hover:bg-slate-50 hover:text-sigap-navy dark:border-slate-700 dark:bg-[#111C26] dark:text-slate-200 dark:hover:border-teal-500/60 dark:hover:bg-slate-800 dark:hover:text-white"
                  >
                    <ShieldCheck
                      className="h-4 w-4 text-slate-500 dark:text-slate-400"
                      aria-hidden="true"
                    />
                    {item.label}
                    <ExternalLink
                      className="h-3 w-3 text-slate-400 dark:text-slate-500"
                      aria-hidden="true"
                    />
                  </Link>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 text-sm font-semibold transition-all duration-150 xl:px-3 ${
                    active
                      ? "bg-sigap-mint text-sigap-teal shadow-2xs dark:bg-teal-950/80 dark:text-teal-300"
                      : "text-slate-700 hover:bg-slate-100/90 hover:text-sigap-navy dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white"
                  }`}
                >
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
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-white text-sigap-navy transition hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:bg-[#111C26] dark:text-slate-200 dark:hover:bg-slate-800"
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
                const isAdmin = item.href === "/admin";

                if (isAdmin) {
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMenuOpen(false)}
                      className="mt-1 flex h-11 items-center justify-between rounded-xl border border-slate-300/90 bg-white px-3.5 text-sm font-semibold text-slate-700 transition hover:border-sigap-teal/50 hover:bg-slate-50 hover:text-sigap-navy dark:border-slate-700 dark:bg-[#111C26] dark:text-slate-200 dark:hover:border-teal-500/60 dark:hover:bg-slate-800"
                    >
                      <span className="flex items-center gap-2">
                        <ShieldCheck
                          className="h-4 w-4 text-slate-500 dark:text-slate-400"
                          aria-hidden="true"
                        />
                        Portal Admin
                      </span>
                      <ExternalLink
                        className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500"
                        aria-hidden="true"
                      />
                    </Link>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex h-11 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition ${
                      active
                        ? "bg-sigap-mint text-sigap-teal dark:bg-teal-950/80 dark:text-teal-300"
                        : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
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