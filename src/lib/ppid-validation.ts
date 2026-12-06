export const KATEGORI_PEMOHON_OPTIONS = [
  "Perorangan",
  "Kelompok Masyarakat",
  "Lembaga",
] as const;

export const CARA_MEMPEROLEH_OPTIONS = [
  "Melihat",
  "Membaca",
  "Mendengarkan",
  "Mencatat",
] as const;

export const BENTUK_SALINAN_OPTIONS = ["Softcopy", "Hardcopy"] as const;

export const CARA_PENGIRIMAN_OPTIONS = [
  "Email",
  "Ambil Langsung ke Kantor",
] as const;

export type KategoriPemohon = (typeof KATEGORI_PEMOHON_OPTIONS)[number];
export type CaraMemperoleh = (typeof CARA_MEMPEROLEH_OPTIONS)[number];
export type BentukSalinan = (typeof BENTUK_SALINAN_OPTIONS)[number];
export type CaraPengiriman = (typeof CARA_PENGIRIMAN_OPTIONS)[number];

export interface PpidFormInput {
  namaLengkap: string;
  kategoriPemohon: string;
  pekerjaan: string;
  email: string;
  telepon: string;
  alamatLengkap: string;
  nik: string;
  rincianInformasi: string;
  tujuanPenggunaan: string;
  caraMemperoleh: string;
  bentukSalinan: string;
  caraPengiriman: string;
}

/**
 * Data tervalidasi yang siap disimpan ke database.
 * Sengaja TIDAK memiliki properti `nik` agar NIK tidak pernah tersimpan,
 * tercatat di log, maupun dikembalikan dalam respons API.
 */
export interface ValidatedPpidPayload {
  namaLengkap: string;
  kategoriPemohon: KategoriPemohon;
  pekerjaan: string;
  email: string;
  telepon: string;
  alamatLengkap: string;
  rincianInformasi: string;
  tujuanPenggunaan: string;
  caraMemperoleh: CaraMemperoleh;
  bentukSalinan: BentukSalinan;
  caraPengiriman: CaraPengiriman;
}

export type PpidFieldName = keyof PpidFormInput;
export type PpidValidationErrors = Partial<Record<PpidFieldName, string>>;

export type PpidValidationResult =
  | { ok: true; data: ValidatedPpidPayload }
  | { ok: false; errors: PpidValidationErrors };

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NIK_REGEX = /^\d{16}$/;
const PHONE_ALLOWED_REGEX = /^[0-9+\-\s()]+$/;
const TIKET_REGEX = /^PPID-\d{4}-\d{4,}$/;

function cleanString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function validatePpidInput(raw: Partial<Record<PpidFieldName, unknown>>): PpidValidationResult {
  const errors: PpidValidationErrors = {};

  const namaLengkap = cleanString(raw.namaLengkap);
  const kategoriPemohon = cleanString(raw.kategoriPemohon);
  const pekerjaan = cleanString(raw.pekerjaan);
  const email = cleanString(raw.email).toLowerCase();
  const telepon = cleanString(raw.telepon);
  const alamatLengkap = cleanString(raw.alamatLengkap);
  const nik = cleanString(raw.nik);
  const rincianInformasi = cleanString(raw.rincianInformasi);
  const tujuanPenggunaan = cleanString(raw.tujuanPenggunaan);
  const caraMemperoleh = cleanString(raw.caraMemperoleh);
  const bentukSalinan = cleanString(raw.bentukSalinan);
  const caraPengiriman = cleanString(raw.caraPengiriman);

  if (!namaLengkap) {
    errors.namaLengkap = "Nama lengkap wajib diisi. Masukkan nama lengkap sesuai identitas Anda.";
  } else if (namaLengkap.length < 2) {
    errors.namaLengkap = "Nama lengkap terlalu pendek. Isi minimal 2 huruf.";
  } else if (namaLengkap.length > 120) {
    errors.namaLengkap = "Nama lengkap terlalu panjang. Maksimal 120 karakter.";
  }

  if (!KATEGORI_PEMOHON_OPTIONS.includes(kategoriPemohon as KategoriPemohon)) {
    errors.kategoriPemohon =
      "Kategori pemohon wajib dipilih. Pilih salah satu: Perorangan, Kelompok Masyarakat, atau Lembaga.";
  }

  if (!pekerjaan) {
    errors.pekerjaan = "Pekerjaan wajib diisi. Contoh: Mahasiswa, Ibu Rumah Tangga, atau Kader Posyandu.";
  } else if (pekerjaan.length < 2) {
    errors.pekerjaan = "Pekerjaan terlalu pendek. Isi minimal 2 huruf.";
  } else if (pekerjaan.length > 100) {
    errors.pekerjaan = "Pekerjaan terlalu panjang. Maksimal 100 karakter.";
  }

  if (!email) {
    errors.email = "Email wajib diisi. Masukkan alamat email aktif seperti nama@contoh.id.";
  } else if (!EMAIL_REGEX.test(email) || email.length > 120) {
    errors.email = "Format email belum valid. Periksa penulisan seperti nama@domain.com tanpa spasi.";
  }

  const phoneDigits = telepon.replace(/\D/g, "");
  if (!telepon) {
    errors.telepon = "Nomor HP atau WhatsApp wajib diisi. Contoh: 081234567890.";
  } else if (!PHONE_ALLOWED_REGEX.test(telepon) || phoneDigits.length < 9 || phoneDigits.length > 15) {
    errors.telepon =
      "Format nomor HP/WhatsApp belum valid. Gunakan 9 sampai 15 digit angka, misalnya 081234567890.";
  }

  if (!alamatLengkap) {
    errors.alamatLengkap =
      "Alamat lengkap wajib diisi. Tuliskan jalan, kelurahan, dan kecamatan tempat tinggal Anda.";
  } else if (alamatLengkap.length < 10) {
    errors.alamatLengkap =
      "Alamat lengkap terlalu singkat. Lengkapi minimal 10 karakter termasuk kelurahan/kecamatan.";
  } else if (alamatLengkap.length > 300) {
    errors.alamatLengkap = "Alamat lengkap terlalu panjang. Maksimal 300 karakter.";
  }

  if (!nik) {
    errors.nik = "NIK wajib diisi untuk validasi format. Masukkan 16 digit angka tanpa spasi.";
  } else if (!NIK_REGEX.test(nik)) {
    errors.nik =
      "NIK harus tepat 16 digit angka (0–9) tanpa spasi, huruf, atau tanda baca.";
  }

  if (!rincianInformasi) {
    errors.rincianInformasi =
      "Rincian informasi yang dibutuhkan wajib diisi. Jelaskan data atau dokumen yang Anda perlukan.";
  } else if (rincianInformasi.length < 10) {
    errors.rincianInformasi =
      "Rincian informasi terlalu singkat. Jelaskan minimal 10 karakter agar petugas mudah memprosesnya.";
  } else if (rincianInformasi.length > 1000) {
    errors.rincianInformasi = "Rincian informasi terlalu panjang. Maksimal 1.000 karakter.";
  }

  if (!tujuanPenggunaan) {
    errors.tujuanPenggunaan =
      "Tujuan penggunaan informasi wajib diisi. Contoh: Penelitian skripsi atau sosialisasi warga.";
  } else if (tujuanPenggunaan.length < 5) {
    errors.tujuanPenggunaan = "Tujuan penggunaan terlalu singkat. Isi minimal 5 karakter.";
  } else if (tujuanPenggunaan.length > 500) {
    errors.tujuanPenggunaan = "Tujuan penggunaan terlalu panjang. Maksimal 500 karakter.";
  }

  if (!CARA_MEMPEROLEH_OPTIONS.includes(caraMemperoleh as CaraMemperoleh)) {
    errors.caraMemperoleh =
      "Cara memperoleh informasi wajib dipilih. Pilih Melihat, Membaca, Mendengarkan, atau Mencatat.";
  }

  if (!BENTUK_SALINAN_OPTIONS.includes(bentukSalinan as BentukSalinan)) {
    errors.bentukSalinan =
      "Bentuk salinan wajib dipilih. Pilih Softcopy atau Hardcopy.";
  }

  if (!CARA_PENGIRIMAN_OPTIONS.includes(caraPengiriman as CaraPengiriman)) {
    errors.caraPengiriman =
      "Cara pengiriman wajib dipilih. Pilih Email atau Ambil Langsung ke Kantor.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      namaLengkap,
      kategoriPemohon: kategoriPemohon as KategoriPemohon,
      pekerjaan,
      email,
      telepon,
      alamatLengkap,
      rincianInformasi,
      tujuanPenggunaan,
      caraMemperoleh: caraMemperoleh as CaraMemperoleh,
      bentukSalinan: bentukSalinan as BentukSalinan,
      caraPengiriman: caraPengiriman as CaraPengiriman,
    },
  };
}

export function formatNomorTiket(tahun: number, nomorUrut: number): string {
  const padded = String(nomorUrut).padStart(4, "0");
  return `PPID-${tahun}-${padded}`;
}

export function normalizeNomorTiket(raw: string): string {
  return raw.trim().toUpperCase();
}

export function isValidNomorTiketFormat(tiket: string): boolean {
  return TIKET_REGEX.test(normalizeNomorTiket(tiket));
}
