import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: {
    default: "SIGAP KB | Sistem Informasi Geografis dan Pelayanan KB Kota Semarang",
    template: "%s | SIGAP KB",
  },
  description:
    "Prototipe web SIGAP KB (Sistem Informasi Geografis dan Pelayanan KB) — pembaruan Portal Disdalduk KB Kota Semarang dengan peta faskes KB, dasbor pendampingan keluarga, layanan PPID, dan informasi layanan KB.",
};

const themeInitScript = `
  (function() {
    try {
      var saved = localStorage.getItem('primadona-theme');
      var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (saved === 'dark' || (!saved && prefersDark)) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <a
          href="#konten-utama"
          className="skip-link rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-lg"
        >
          Lewati ke konten utama
        </a>

        <Header />

        <main id="konten-utama" className="flex-1">
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}
