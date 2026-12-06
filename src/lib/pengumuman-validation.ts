export type KategoriPengumuman = "pengumuman" | "agenda" | "layanan";
export type StatusPengumuman = "draf" | "terbit" | "arsip";

export const KATEGORI_PENGUMUMAN_LIST: { id: KategoriPengumuman; label: string }[] = [
  { id: "pengumuman", label: "Pengumuman" },
  { id: "agenda", label: "Agenda" },
  { id: "layanan", label: "Layanan" },
];

export const STATUS_PENGUMUMAN_LIST: { id: StatusPengumuman; label: string }[] = [
  { id: "draf", label: "Draf" },
  { id: "terbit", label: "Terbit" },
  { id: "arsip", label: "Arsip" },
];

export interface PengumumanInput {
  judul: string;
  ringkasan: string;
  isi: string;
  kategori: KategoriPengumuman;
  status: StatusPengumuman;
  disematkan: boolean;
  tanggalTerbit: string;
  tanggalBerakhir: string | null;
  tanggalKegiatan: string | null;
  lokasiKegiatan: string | null;
}

export type PengumumanValidationResult =
  | { ok: true; data: PengumumanInput }
  | { ok: false; errors: Record<string, string> };

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

/**
 * Menghasilkan tanggal hari ini dalam zona lokal server berformat YYYY-MM-DD.
 */
export function getTodayIsoDate(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Format tanggal YYYY-MM-DD ke bahasa Indonesia (mis. "7 Desember 2026").
 */
export function formatTanggalIndonesia(isoDate: string | null | undefined): string {
  if (!isoDate) return "-";
  const datePart = isoDate.slice(0, 10);
  if (!isValidIsoDate(datePart)) return isoDate;
  const [y, m, d] = datePart.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

export function getLabelKategoriPengumuman(kategori: KategoriPengumuman): string {
  return KATEGORI_PENGUMUMAN_LIST.find((k) => k.id === kategori)?.label ?? kategori;
}

export function getLabelStatusPengumuman(status: StatusPengumuman): string {
  return STATUS_PENGUMUMAN_LIST.find((s) => s.id === status)?.label ?? status;
}

/**
 * Membuat slug aman URL dari judul.
 */
export function buatSlugDasar(judul: string): string {
  const normalized = judul
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .replace(/[\s-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");

  return normalized || "pengumuman";
}

/**
 * Memastikan slug unik terhadap kumpulan slug yang sudah ada di database.
 */
export function buatSlugUnik(judul: string, existingSlugs: Iterable<string>): string {
  const base = buatSlugDasar(judul);
  const taken = new Set<string>();
  for (const s of existingSlugs) {
    taken.add(s.toLowerCase());
  }
  if (!taken.has(base)) return base;

  let counter = 2;
  while (taken.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

/**
 * Memecah isi teks biasa menjadi array paragraf non-kosong.
 * Dirender sebagai teks React biasa (tanpa HTML bebas) agar aman dari XSS.
 */
export function splitParagrafTeks(isi: string): string[] {
  return isi
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

function cleanSingleLine(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
}

function cleanMultiLine(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

export function validatePengumumanPayload(raw: unknown): PengumumanValidationResult {
  if (!raw || typeof raw !== "object") {
    return {
      ok: false,
      errors: { umum: "Data pengumuman tidak valid." },
    };
  }

  const body = raw as Record<string, unknown>;
  const errors: Record<string, string> = {};

  const judul = cleanSingleLine(body.judul);
  if (!judul) {
    errors.judul = "Judul wajib diisi.";
  } else if (judul.length > 180) {
    errors.judul = "Judul maksimal 180 karakter.";
  }

  const ringkasan = cleanSingleLine(body.ringkasan);
  if (!ringkasan) {
    errors.ringkasan = "Ringkasan wajib diisi.";
  } else if (ringkasan.length > 200) {
    errors.ringkasan = "Ringkasan maksimal 200 karakter.";
  }

  const isi = cleanMultiLine(body.isi);
  if (!isi) {
    errors.isi = "Isi pengumuman wajib diisi.";
  } else if (isi.length > 10000) {
    errors.isi = "Isi pengumuman maksimal 10.000 karakter.";
  }

  const kategoriRaw = typeof body.kategori === "string" ? body.kategori.trim() : "";
  const kategoriValid =
    kategoriRaw === "pengumuman" || kategoriRaw === "agenda" || kategoriRaw === "layanan";
  if (!kategoriValid) {
    errors.kategori = "Kategori harus dipilih: pengumuman, agenda, atau layanan.";
  }

  const statusRaw = typeof body.status === "string" ? body.status.trim() : "draf";
  const statusValid =
    statusRaw === "draf" || statusRaw === "terbit" || statusRaw === "arsip";
  if (!statusValid) {
    errors.status = "Status harus dipilih: draf, terbit, atau arsip.";
  }

  const disematkan = Boolean(body.disematkan);

  const tanggalTerbit = cleanSingleLine(body.tanggalTerbit ?? body.tanggal_terbit);
  if (!tanggalTerbit) {
    errors.tanggalTerbit = "Tanggal terbit wajib diisi.";
  } else if (!isValidIsoDate(tanggalTerbit)) {
    errors.tanggalTerbit = "Format tanggal terbit tidak valid (YYYY-MM-DD).";
  }

  const tanggalBerakhirRaw = cleanSingleLine(body.tanggalBerakhir ?? body.tanggal_berakhir);
  let tanggalBerakhir: string | null = null;
  if (tanggalBerakhirRaw) {
    if (!isValidIsoDate(tanggalBerakhirRaw)) {
      errors.tanggalBerakhir = "Format tanggal berakhir tidak valid (YYYY-MM-DD).";
    } else if (isValidIsoDate(tanggalTerbit) && tanggalBerakhirRaw < tanggalTerbit) {
      errors.tanggalBerakhir = "Tanggal berakhir tidak boleh lebih awal dari tanggal terbit.";
    } else {
      tanggalBerakhir = tanggalBerakhirRaw;
    }
  }

  const tanggalKegiatanRaw = cleanSingleLine(body.tanggalKegiatan ?? body.tanggal_kegiatan);
  let tanggalKegiatan: string | null = null;
  if (tanggalKegiatanRaw) {
    if (!isValidIsoDate(tanggalKegiatanRaw)) {
      errors.tanggalKegiatan = "Format tanggal kegiatan tidak valid (YYYY-MM-DD).";
    } else {
      tanggalKegiatan = tanggalKegiatanRaw;
    }
  }

  const lokasiKegiatanRaw = cleanSingleLine(body.lokasiKegiatan ?? body.lokasi_kegiatan);
  let lokasiKegiatan: string | null = null;
  if (lokasiKegiatanRaw) {
    if (lokasiKegiatanRaw.length > 200) {
      errors.lokasiKegiatan = "Lokasi kegiatan maksimal 200 karakter.";
    } else {
      lokasiKegiatan = lokasiKegiatanRaw;
    }
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      judul,
      ringkasan,
      isi,
      kategori: kategoriRaw as KategoriPengumuman,
      status: statusRaw as StatusPengumuman,
      disematkan,
      tanggalTerbit,
      tanggalBerakhir,
      tanggalKegiatan,
      lokasiKegiatan,
    },
  };
}

export function isStatusPengumuman(raw: unknown): raw is StatusPengumuman {
  return raw === "draf" || raw === "terbit" || raw === "arsip";
}

export function parseFilterKategoriPengumuman(raw?: string): KategoriPengumuman | "semua" {
  if (raw === "pengumuman" || raw === "agenda" || raw === "layanan") return raw;
  return "semua";
}

export function parseFilterStatusPengumuman(raw?: string): StatusPengumuman | "semua" {
  if (raw === "draf" || raw === "terbit" || raw === "arsip") return raw;
  return "semua";
}
