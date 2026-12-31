import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SiteChrome } from "@/components/layout/SiteChrome";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SIGAP KB | Sistem Informasi Geografis dan Pelayanan KB Kota Semarang",
    template: "%s | SIGAP KB",
  },
  description:
    "SIGAP KB (Sistem Informasi Geografis dan Pelayanan KB) — peta faskes KB, dasbor pendampingan keluarga, layanan PPID, dan informasi layanan KB Kota Semarang.",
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
    <html
      lang="id"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col font-sans">
        <a
          href="#konten-utama"
          className="skip-link rounded-xl bg-sigap-teal px-4 py-2 text-sm font-semibold text-white shadow-lg"
        >
          Lewati ke konten utama
        </a>

        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
