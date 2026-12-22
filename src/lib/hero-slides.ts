import fs from "node:fs";
import path from "node:path";

export type HeroSlideIcon = "stethoscope" | "users" | "heart-handshake";

export interface HeroSlide {
  id: string;
  badge: string;
  title: string;
  caption: string;
  location: string;
  alt: string;
  icon: HeroSlideIcon;
  imageSrc: string | null;
  expectedFilename: string;
}

interface HeroSlideDefinition {
  id: string;
  baseName: string;
  badge: string;
  title: string;
  caption: string;
  location: string;
  alt: string;
  icon: HeroSlideIcon;
}

const SUPPORTED_EXTENSIONS = [".webp", ".jpg", ".jpeg", ".png"] as const;

const HERO_SLIDE_DEFINITIONS: readonly HeroSlideDefinition[] = [
  {
    id: "pelayanan-kb",
    baseName: "pelayanan-kb",
    badge: "Pelayanan KB",
    title: "Pelayanan KB di Fasilitas Kesehatan",
    caption:
      "Konseling metode kontrasepsi dan layanan kesehatan reproduksi yang mudah diakses warga di seluruh faskes KB.",
    location: "Faskes KB · Kota Semarang",
    alt: "Dokumentasi kegiatan pelayanan KB dan konseling kesehatan reproduksi di fasilitas kesehatan Kota Semarang",
    icon: "stethoscope",
  },
  {
    id: "pendampingan-keluarga",
    baseName: "pendampingan-keluarga",
    badge: "Pendampingan TPK",
    title: "Pendampingan Keluarga Terpadu",
    caption:
      "Pemantauan dan pendampingan calon pengantin, ibu hamil, ibu pasca salin, serta anak di bawah dua tahun di 16 kecamatan.",
    location: "Tim Pendamping Keluarga · 16 Kecamatan",
    alt: "Dokumentasi kegiatan pendampingan keluarga oleh Tim Pendamping Keluarga Kota Semarang",
    icon: "users",
  },
  {
    id: "kegiatan-kader",
    baseName: "kegiatan-kader",
    badge: "Kader & Lapangan",
    title: "Kegiatan Kader & Pelayanan Masyarakat",
    caption:
      "Edukasi keluarga berencana, penyuluhan lapangan, dan pelayanan masyarakat bersama kader serta petugas PKB/PLKB.",
    location: "Layanan Masyarakat · Kota Semarang",
    alt: "Dokumentasi kegiatan kader, petugas lapangan KB, dan pelayanan masyarakat di Kota Semarang",
    icon: "heart-handshake",
  },
];

function resolveLocalHeroImage(baseName: string): string | null {
  const heroDir = path.join(process.cwd(), "public", "images", "hero");

  for (const ext of SUPPORTED_EXTENSIONS) {
    const filePath = path.join(heroDir, `${baseName}${ext}`);
    if (fs.existsSync(filePath)) {
      return `/images/hero/${baseName}${ext}`;
    }
  }

  return null;
}

export function getHeroSlides(): HeroSlide[] {
  return HERO_SLIDE_DEFINITIONS.map((slide) => ({
    id: slide.id,
    badge: slide.badge,
    title: slide.title,
    caption: slide.caption,
    location: slide.location,
    alt: slide.alt,
    icon: slide.icon,
    imageSrc: resolveLocalHeroImage(slide.baseName),
    expectedFilename: `/images/hero/${slide.baseName}.jpg`,
  }));
}
