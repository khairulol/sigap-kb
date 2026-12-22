"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";

interface SiteChromeProps {
  children: ReactNode;
}

export function SiteChrome({ children }: SiteChromeProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdminRoute) {
    return (
      <main id="konten-utama" className="min-h-screen flex-1">
        {children}
      </main>
    );
  }

  return (
    <>
      <Header />
      <main id="konten-utama" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
