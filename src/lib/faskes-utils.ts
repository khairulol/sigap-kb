export type LayananFaskesId = "vasektomi" | "tubektomi" | "iud" | "implan";

export interface PerlengkapanMinimal {
  alat: string;
  jumlah: number;
}

export interface LayananFaskesStatus {
  vasektomi: boolean;
  tubektomi: boolean;
  iud: boolean;
  implan: boolean;
}

export const LAYANAN_FASKES_LIST: {
  id: LayananFaskesId;
  label: string;
  alatPendukung: string;
}[] = [
  { id: "vasektomi", label: "Vasektomi", alatPendukung: "Vasektomi Kit" },
  { id: "tubektomi", label: "Tubektomi", alatPendukung: "Minilaparotomi Kit / Laparoskopi" },
  { id: "iud", label: "IUD", alatPendukung: "IUD Kit" },
  { id: "implan", label: "Implan", alatPendukung: "Implant Removal Kit" },
];

const UPPERCASE_ACRONYMS = new Set([
  "RS",
  "RSU",
  "RSUD",
  "RSIA",
  "RSUP",
  "RSJ",
  "RST",
  "RSB",
  "RSI",
  "TPMB",
  "PMB",
  "KB",
  "SMC",
  "PKU",
  "UPTD",
  "KIA",
  "BP",
  "RB",
  "RT",
  "RW",
  "TNI",
  "AD",
  "AL",
  "AU",
  "POLRI",
  "BKKBN",
  "PKK",
  "IUD",
  "MOP",
  "MOW",
  "KM",
  "II",
  "III",
  "IV",
  "VI",
  "VII",
  "VIII",
  "IX",
  "XI",
  "XII",
]);

const LOWERCASE_WORDS = new Set(["dan", "di", "ke", "dari", "yang", "atau", "dengan"]);

export function cleanSpaces(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

function formatWord(word: string, isFirstWord: boolean): string {
  // Pisahkan tanda baca di awal/akhir kata (misal "(SMC)" atau "RS.")
  const match = word.match(/^([^A-Za-z0-9]*)(.*?)([^A-Za-z0-9]*)$/);
  if (!match) return word;
  const [, prefix, core, suffix] = match;
  if (!core) return word;

  // Tangani kata yang dihubungkan tanda hubung atau garis miring (misal "KIA-KB" atau "RT/RW")
  if (core.includes("/") || core.includes("-")) {
    const formattedCore = core
      .split(/([/-])/)
      .map((part, idx) => (part === "/" || part === "-" ? part : formatWord(part, isFirstWord && idx === 0)))
      .join("");
    return `${prefix}${formattedCore}${suffix}`;
  }

  const upper = core.toUpperCase();
  const lower = core.toLowerCase();

  // Tangani gelar dokter ("dr." dengan titik di suffix)
  if (lower === "dr" && suffix.startsWith(".")) {
    return `${prefix}dr${suffix}`;
  }

  if (UPPERCASE_ACRONYMS.has(upper)) {
    return `${prefix}${upper}${suffix}`;
  }

  if (!isFirstWord && LOWERCASE_WORDS.has(lower)) {
    return `${prefix}${lower}${suffix}`;
  }

  // Huruf kapital di awal kata, sisanya huruf kecil
  return `${prefix}${lower.charAt(0).toUpperCase()}${lower.slice(1)}${suffix}`;
}

/**
 * Merapikan spasi dan mengubah teks yang KAPITAL SEMUA menjadi Title Case
 * sambil mempertahankan singkatan umum fasilitas kesehatan (RS, TPMB, KB, SMC, PKU, dll.).
 */
export function formatNamaAtauAlamat(raw: string): string {
  const cleaned = cleanSpaces(raw);
  if (!cleaned) return "";

  const hasLetters = /[A-Za-z]/.test(cleaned);
  const isAllCaps = hasLetters && cleaned === cleaned.toUpperCase();

  if (!isAllCaps) {
    // Tetap pastikan singkatan penting & spasi rapi walau input bukan kapital semua
    return cleaned;
  }

  return cleaned
    .split(" ")
    .map((word, index) => formatWord(word, index === 0))
    .join(" ");
}

/**
 * Menghapus nomor urut di awal nama alat (contoh: "1. Tensimeter & Stetoskop" -> "Tensimeter & Stetoskop").
 */
export function cleanNamaAlat(raw: string): string {
  const cleaned = cleanSpaces(raw);
  return cleanSpaces(cleaned.replace(/^\d+\s*[.)\-:]\s*/, ""));
}

/**
 * Menurunkan status 4 layanan KB dari daftar perlengkapan faskes.
 * Layanan dianggap tersedia HANYA jika jumlah alat terkait > 0.
 */
export function deriveLayananStatus(
  perlengkapan: PerlengkapanMinimal[]
): LayananFaskesStatus {
  let vasektomi = false;
  let tubektomi = false;
  let iud = false;
  let implan = false;

  for (const item of perlengkapan) {
    if (!Number.isFinite(item.jumlah) || item.jumlah <= 0) continue;
    const alat = cleanNamaAlat(item.alat).toLowerCase();

    if (alat.includes("vasektomi kit")) {
      vasektomi = true;
    }
    if (alat.includes("minilaparotomi kit") || alat.includes("laparoskopi")) {
      tubektomi = true;
    }
    if (alat.includes("iud kit")) {
      iud = true;
    }
    if (alat.includes("implant removal kit")) {
      implan = true;
    }
  }

  return { vasektomi, tubektomi, iud, implan };
}

export function deriveLayananLabels(
  perlengkapan: PerlengkapanMinimal[]
): LayananFaskesId[] {
  const status = deriveLayananStatus(perlengkapan);
  const labels: LayananFaskesId[] = [];
  if (status.vasektomi) labels.push("vasektomi");
  if (status.tubektomi) labels.push("tubektomi");
  if (status.iud) labels.push("iud");
  if (status.implan) labels.push("implan");
  return labels;
}

/**
 * Menghitung jarak permukaan bumi antara dua koordinat (dalam kilometer) menggunakan rumus Haversine.
 */
export function hitungJarakKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Radius rata-rata bumi dalam km
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatJarakKm(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} km`;
}
