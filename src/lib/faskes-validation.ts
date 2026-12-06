import { KECAMATAN_SEMARANG } from "./constants";
import { cleanSpaces } from "./faskes-utils";

export const SEMARANG_LAT_MIN = -7.2;
export const SEMARANG_LAT_MAX = -6.85;
export const SEMARANG_LNG_MIN = 110.2;
export const SEMARANG_LNG_MAX = 110.6;

export const JENIS_FASKES_OPTIONS = [
  "Puskesmas",
  "RS Umum",
  "RS Khusus",
  "Klinik Pratama",
  "Praktik Mandiri Bidan (Setara Faskes)",
] as const;

export const KEPEMILIKAN_OPTIONS = [
  "Pemkab/Pemkot",
  "Pemprov",
  "Pemerintah Pusat",
  "Swasta",
  "Perorangan",
  "TNI",
  "POLRI",
] as const;

export const PERLENGKAPAN_BAKU: readonly { alat: string; satuan: string }[] = [
  { alat: "Tensimeter & Stetoskop", satuan: "set" },
  { alat: "Timbangan Berat Badan", satuan: "unit" },
  { alat: "Kursi/Meja Ginekolog", satuan: "unit" },
  { alat: "Sterilisator", satuan: "unit" },
  { alat: "IUD Kit", satuan: "set" },
  { alat: "Implant Removal Kit", satuan: "set" },
  { alat: "Vasektomi Kit", satuan: "set" },
  { alat: "Minilaparotomi Kit", satuan: "set" },
  { alat: "Laparoskopi", satuan: "set" },
  { alat: "Ruang Konseling KB dan Kesehatan Reproduksi", satuan: "ruang" },
  { alat: "Konseling Kit (ABPK)", satuan: "set" },
  { alat: "Materi Kesehatan Reproduksi", satuan: "buah" },
  { alat: "BP3K/ Buku Standarisasi Pelayanan KB", satuan: "set" },
  { alat: "Sarana Komputer/Laptop", satuan: "unit" },
];

export interface FaskesPerlengkapanInput {
  alat: string;
  jumlah: string | number;
}

export interface FaskesFormRawInput {
  nama?: unknown;
  alamat?: unknown;
  kelurahan?: unknown;
  kecamatan?: unknown;
  jenis?: unknown;
  kepemilikan?: unknown;
  lat?: unknown;
  lng?: unknown;
  perlengkapan?: unknown;
}

export interface ValidatedFaskesPayload {
  nama: string;
  alamat: string;
  kelurahan: string;
  kecamatan: string;
  jenis: (typeof JENIS_FASKES_OPTIONS)[number];
  kepemilikan: string;
  lat: number;
  lng: number;
  perlengkapan: { alat: string; jumlah: number; satuan: string }[];
}

export type FaskesValidationErrors = Record<string, string>;

export type FaskesValidationResult =
  | { ok: true; data: ValidatedFaskesPayload }
  | { ok: false; errors: FaskesValidationErrors };

/**
 * Normalisasi nama faskes untuk pengecekan duplikat dalam satu kecamatan
 * (tidak peka huruf besar-kecil dan mengabaikan spasi berlebih).
 */
export function normalizeFaskesNameKey(raw: string): string {
  return cleanSpaces(raw).toLowerCase();
}

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? cleanSpaces(value) : "";
}

function parseCoordinate(raw: unknown): number | null {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().replace(",", ".");
  if (!cleaned) return null;
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return Number.NaN;
  return Number(cleaned);
}

function parseNonNegativeInt(raw: unknown): number | null {
  if (typeof raw === "number") {
    return Number.isInteger(raw) ? raw : Number.NaN;
  }
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim();
  if (!cleaned) return null;
  if (!/^-?\d+$/.test(cleaned)) return Number.NaN;
  return Number.parseInt(cleaned, 10);
}

export function validateFaskesFormInput(raw: FaskesFormRawInput): FaskesValidationResult {
  const errors: FaskesValidationErrors = {};

  const nama = asTrimmedString(raw.nama);
  const alamat = asTrimmedString(raw.alamat);
  const kelurahan = asTrimmedString(raw.kelurahan);
  const kecamatan = asTrimmedString(raw.kecamatan);
  const jenis = asTrimmedString(raw.jenis);
  const kepemilikan = asTrimmedString(raw.kepemilikan);

  if (!nama) {
    errors.nama = "Nama faskes wajib diisi.";
  } else if (nama.length < 3 || nama.length > 150) {
    errors.nama = "Nama faskes harus antara 3 sampai 150 karakter.";
  }

  if (!alamat) {
    errors.alamat = "Alamat faskes wajib diisi.";
  } else if (alamat.length < 5 || alamat.length > 250) {
    errors.alamat = "Alamat harus antara 5 sampai 250 karakter.";
  }

  if (!kelurahan) {
    errors.kelurahan = "Kelurahan wajib diisi.";
  } else if (kelurahan.length < 2 || kelurahan.length > 100) {
    errors.kelurahan = "Kelurahan harus antara 2 sampai 100 karakter.";
  }

  if (!KECAMATAN_SEMARANG.includes(kecamatan)) {
    errors.kecamatan = "Kecamatan wajib dipilih dari daftar 16 kecamatan Kota Semarang.";
  }

  if (!JENIS_FASKES_OPTIONS.includes(jenis as (typeof JENIS_FASKES_OPTIONS)[number])) {
    errors.jenis = "Jenis faskes wajib dipilih dari 5 jenis faskes yang tersedia.";
  }

  if (!kepemilikan) {
    errors.kepemilikan = "Kepemilikan faskes wajib diisi atau dipilih.";
  } else if (kepemilikan.length > 80) {
    errors.kepemilikan = "Kepemilikan maksimal 80 karakter.";
  }

  const lat = parseCoordinate(raw.lat);
  if (lat === null) {
    errors.lat = "Latitude wajib diisi. Klik peta atau masukkan angka koordinat (contoh: -6.9904).";
  } else if (Number.isNaN(lat)) {
    errors.lat = "Format Latitude harus berupa angka desimal yang valid (contoh: -6.9904).";
  } else if (lat < SEMARANG_LAT_MIN || lat > SEMARANG_LAT_MAX) {
    errors.lat = `Latitude berada di luar wilayah Kota Semarang (${SEMARANG_LAT_MIN} s.d. ${SEMARANG_LAT_MAX}).`;
  }

  const lng = parseCoordinate(raw.lng);
  if (lng === null) {
    errors.lng = "Longitude wajib diisi. Klik peta atau masukkan angka koordinat (contoh: 110.4229).";
  } else if (Number.isNaN(lng)) {
    errors.lng = "Format Longitude harus berupa angka desimal yang valid (contoh: 110.4229).";
  } else if (lng < SEMARANG_LNG_MIN || lng > SEMARANG_LNG_MAX) {
    errors.lng = `Longitude berada di luar wilayah Kota Semarang (${SEMARANG_LNG_MIN} s.d. ${SEMARANG_LNG_MAX}).`;
  }

  // Validasi 14 perlengkapan baku (satuan diambil otomatis dari PERLENGKAPAN_BAKU)
  const rawPerlengkapanMap = new Map<string, unknown>();
  if (Array.isArray(raw.perlengkapan)) {
    for (const entry of raw.perlengkapan) {
      if (entry && typeof entry === "object" && "alat" in entry && "jumlah" in entry) {
        const key = asTrimmedString((entry as { alat: unknown }).alat);
        if (key) {
          rawPerlengkapanMap.set(key, (entry as { jumlah: unknown }).jumlah);
        }
      }
    }
  } else if (raw.perlengkapan && typeof raw.perlengkapan === "object") {
    for (const [k, v] of Object.entries(raw.perlengkapan as Record<string, unknown>)) {
      rawPerlengkapanMap.set(cleanSpaces(k), v);
    }
  }

  const validatedPerlengkapan: { alat: string; jumlah: number; satuan: string }[] = [];
  for (let i = 0; i < PERLENGKAPAN_BAKU.length; i++) {
    const baku = PERLENGKAPAN_BAKU[i];
    const rawVal = rawPerlengkapanMap.get(baku.alat);
    const parsed = parseNonNegativeInt(rawVal);

    if (parsed === null) {
      errors[`alat_${i}`] = `Jumlah "${baku.alat}" wajib diisi (isi 0 jika tidak tersedia).`;
    } else if (Number.isNaN(parsed) || parsed < 0) {
      errors[`alat_${i}`] = `Jumlah "${baku.alat}" harus berupa bilangan bulat 0 atau lebih.`;
    } else if (parsed > 9999) {
      errors[`alat_${i}`] = `Jumlah "${baku.alat}" melebihi batas wajar (maksimal 9.999).`;
    } else {
      validatedPerlengkapan.push({
        alat: baku.alat,
        jumlah: parsed,
        satuan: baku.satuan,
      });
    }
  }

  if (Object.keys(errors).length > 0 || lat === null || lng === null) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      nama,
      alamat,
      kelurahan,
      kecamatan,
      jenis: jenis as (typeof JENIS_FASKES_OPTIONS)[number],
      kepemilikan,
      lat,
      lng,
      perlengkapan: validatedPerlengkapan,
    },
  };
}

/**
 * Menyusun ringkasan perubahan yang spesifik untuk dicatat di tabel riwayat_faskes
 * (menyebut kolom dan alat yang berubah, tanpa menyimpan data pribadi).
 */
export function buildFaskesChangeSummary(
  before: {
    nama: string;
    alamat: string;
    kelurahan: string;
    kecamatan: string;
    jenis: string;
    kepemilikan: string;
    lat: number;
    lng: number;
    perlengkapan: { alat: string; jumlah: number }[];
  },
  after: ValidatedFaskesPayload
): string {
  const changes: string[] = [];

  if (before.nama !== after.nama) {
    changes.push(`Nama diubah menjadi "${after.nama}"`);
  }
  if (before.alamat !== after.alamat) {
    changes.push("Alamat diubah");
  }
  if (before.kelurahan !== after.kelurahan) {
    changes.push(`Kelurahan diubah (${before.kelurahan} menjadi ${after.kelurahan})`);
  }
  if (before.kecamatan !== after.kecamatan) {
    changes.push(`Kecamatan diubah (${before.kecamatan} menjadi ${after.kecamatan})`);
  }
  if (before.jenis !== after.jenis) {
    changes.push(`Jenis diubah (${before.jenis} menjadi ${after.jenis})`);
  }
  if (before.kepemilikan !== after.kepemilikan) {
    changes.push(`Kepemilikan diubah (${before.kepemilikan} menjadi ${after.kepemilikan})`);
  }
  if (
    Math.abs(before.lat - after.lat) > 0.000001 ||
    Math.abs(before.lng - after.lng) > 0.000001
  ) {
    changes.push("Koordinat lokasi diubah");
  }

  const prevAlat = new Map(before.perlengkapan.map((p) => [p.alat, p.jumlah]));
  for (const nextItem of after.perlengkapan) {
    const oldQty = prevAlat.get(nextItem.alat) ?? 0;
    if (oldQty !== nextItem.jumlah) {
      changes.push(`Jumlah ${nextItem.alat} ${oldQty} menjadi ${nextItem.jumlah}`);
    }
  }

  if (changes.length === 0) {
    return "Data faskes disimpan ulang tanpa perubahan nilai.";
  }

  return changes.join("; ");
}
