export type MetodeKontrasepsiMantap = "vasektomi" | "tubektomi";

export interface MopMowRawInput {
  metode?: string;
  usia?: string | number;
  jumlahAnak?: string | number;
  usiaAnakTerkecil?: string | number | null;
  domisiliSemarang?: string | boolean;
}

export interface MopMowValidatedInput {
  metode: MetodeKontrasepsiMantap;
  usia: number;
  jumlahAnak: number;
  usiaAnakTerkecil: number | null;
  domisiliSemarang: boolean;
}

export type MopMowFieldName =
  | "metode"
  | "usia"
  | "jumlahAnak"
  | "usiaAnakTerkecil"
  | "domisiliSemarang";

export type MopMowValidationErrors = Partial<Record<MopMowFieldName, string>>;

export type MopMowValidationResult =
  | { ok: true; data: MopMowValidatedInput }
  | { ok: false; errors: MopMowValidationErrors };

export interface SyaratEvaluasiItem {
  kode: "domisili" | "usia" | "jumlah_anak" | "usia_anak_terkecil";
  judul: string;
  terpenuhi: boolean;
  alasan: string;
}

export interface MopMowEvaluationResult {
  metode: MetodeKontrasepsiMantap;
  metodeLabel: string;
  memenuhiSyaratAwal: boolean;
  statusLabel: "Memenuhi syarat awal" | "Belum memenuhi syarat awal";
  ringkasan: string;
  layananLanjutan: string;
  syarat: SyaratEvaluasiItem[];
}

export const USIA_MINIMAL_MASUK_AKAL = 15;
export const USIA_MAKSIMAL_MASUK_AKAL = 100;
export const JUMLAH_ANAK_MAKSIMAL_MASUK_AKAL = 25;

export const SYARAT_USIA_MINIMAL_VASEKTOMI = 30;
export const SYARAT_ANAK_MINIMAL = 2;
export const SYARAT_USIA_ANAK_TERKECIL_MINIMAL = 2;

function parseNumericValue(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? raw : null;
  }
  const trimmed = raw.trim().replace(",", ".");
  if (!trimmed) return null;
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) return Number.NaN;
  return Number(trimmed);
}

export function validateMopMowInput(raw: MopMowRawInput): MopMowValidationResult {
  const errors: MopMowValidationErrors = {};

  // 1. Metode
  const metode = raw.metode === "vasektomi" || raw.metode === "tubektomi" ? raw.metode : null;
  if (!metode) {
    errors.metode = "Pilih salah satu metode terlebih dahulu: Vasektomi (MOP) atau Tubektomi (MOW).";
  }

  // 2. Usia
  const usia = parseNumericValue(raw.usia);
  if (usia === null) {
    errors.usia = "Usia wajib diisi. Masukkan usia Anda dalam tahun (contoh: 32).";
  } else if (Number.isNaN(usia) || !Number.isInteger(usia)) {
    errors.usia = "Usia harus berupa angka bulat dalam tahun (contoh: 32).";
  } else if (usia < 0) {
    errors.usia = "Usia tidak boleh bernilai negatif.";
  } else if (usia < USIA_MINIMAL_MASUK_AKAL || usia > USIA_MAKSIMAL_MASUK_AKAL) {
    errors.usia = `Usia tidak masuk akal untuk pengecekan layanan KB. Masukkan usia antara ${USIA_MINIMAL_MASUK_AKAL} sampai ${USIA_MAKSIMAL_MASUK_AKAL} tahun.`;
  }

  // 3. Jumlah anak
  const jumlahAnak = parseNumericValue(raw.jumlahAnak);
  if (jumlahAnak === null) {
    errors.jumlahAnak = "Jumlah anak wajib diisi. Masukkan 0 jika belum memiliki anak.";
  } else if (Number.isNaN(jumlahAnak) || !Number.isInteger(jumlahAnak)) {
    errors.jumlahAnak = "Jumlah anak harus berupa angka bulat (contoh: 2).";
  } else if (jumlahAnak < 0) {
    errors.jumlahAnak = "Jumlah anak tidak boleh bernilai negatif.";
  } else if (jumlahAnak > JUMLAH_ANAK_MAKSIMAL_MASUK_AKAL) {
    errors.jumlahAnak = `Jumlah anak melebihi batas wajar (${JUMLAH_ANAK_MAKSIMAL_MASUK_AKAL}). Periksa kembali angka yang dimasukkan.`;
  }

  // 4. Usia anak terkecil (hanya wajib untuk vasektomi)
  let usiaAnakTerkecil: number | null = null;
  if (metode === "vasektomi") {
    const parsedAnak = parseNumericValue(raw.usiaAnakTerkecil);
    if (parsedAnak === null) {
      errors.usiaAnakTerkecil =
        "Usia anak terkecil wajib diisi untuk vasektomi (dalam tahun). Isi 0 jika belum memiliki anak atau usia anak di bawah 1 tahun.";
    } else if (Number.isNaN(parsedAnak)) {
      errors.usiaAnakTerkecil =
        "Usia anak terkecil harus berupa angka dalam tahun (contoh: 2 atau 2.5).";
    } else if (parsedAnak < 0) {
      errors.usiaAnakTerkecil = "Usia anak terkecil tidak boleh bernilai negatif.";
    } else if (jumlahAnak === 0 && parsedAnak > 0) {
      errors.usiaAnakTerkecil =
        "Jika jumlah anak adalah 0, usia anak terkecil harus diisi 0.";
    } else if (
      usia !== null &&
      !Number.isNaN(usia) &&
      usia >= USIA_MINIMAL_MASUK_AKAL &&
      parsedAnak >= usia - 10 &&
      parsedAnak > 0
    ) {
      errors.usiaAnakTerkecil =
        "Usia anak terkecil tidak masuk akal jika dibandingkan dengan usia Anda. Periksa kembali angka yang dimasukkan.";
    } else if (parsedAnak > 80) {
      errors.usiaAnakTerkecil = "Usia anak terkecil melebihi batas wajar. Periksa kembali angka Anda.";
    } else {
      usiaAnakTerkecil = parsedAnak;
    }
  }

  // 5. Domisili Kota Semarang
  let domisiliSemarang: boolean | null = null;
  if (typeof raw.domisiliSemarang === "boolean") {
    domisiliSemarang = raw.domisiliSemarang;
  } else if (raw.domisiliSemarang === "ya") {
    domisiliSemarang = true;
  } else if (raw.domisiliSemarang === "tidak") {
    domisiliSemarang = false;
  }

  if (domisiliSemarang === null) {
    errors.domisiliSemarang =
      "Pilih status domisili Anda: Ya (berdomisili di Kota Semarang) atau Tidak.";
  }

  if (Object.keys(errors).length > 0 || !metode || usia === null || jumlahAnak === null || domisiliSemarang === null) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      metode,
      usia,
      jumlahAnak,
      usiaAnakTerkecil,
      domisiliSemarang,
    },
  };
}

export function evaluateMopMowEligibility(
  input: MopMowValidatedInput
): MopMowEvaluationResult {
  const syarat: SyaratEvaluasiItem[] = [];

  // Syarat 1: Domisili Kota Semarang (berlaku untuk MOP & MOW)
  syarat.push({
    kode: "domisili",
    judul: "Domisili Kota Semarang",
    terpenuhi: input.domisiliSemarang,
    alasan: input.domisiliSemarang
      ? "Anda berdomisili di Kota Semarang (siapkan fotokopi KTP atau surat keterangan domisili dan KK)."
      : "Layanan program ini diprioritaskan bagi warga yang memiliki KTP atau surat keterangan domisili Kota Semarang.",
  });

  if (input.metode === "vasektomi") {
    // Syarat 2 (MOP): Usia minimal 30 tahun
    const usiaOk = input.usia >= SYARAT_USIA_MINIMAL_VASEKTOMI;
    syarat.push({
      kode: "usia",
      judul: `Usia minimal ${SYARAT_USIA_MINIMAL_VASEKTOMI} tahun`,
      terpenuhi: usiaOk,
      alasan: usiaOk
        ? `Usia Anda ${input.usia} tahun, sudah memenuhi batas minimal ${SYARAT_USIA_MINIMAL_VASEKTOMI} tahun.`
        : `Usia Anda ${input.usia} tahun, masih di bawah batas minimal ${SYARAT_USIA_MINIMAL_VASEKTOMI} tahun untuk vasektomi (MOP).`,
    });

    // Syarat 3 (MOP): Jumlah anak minimal 2
    const anakOk = input.jumlahAnak >= SYARAT_ANAK_MINIMAL;
    syarat.push({
      kode: "jumlah_anak",
      judul: `Jumlah anak minimal ${SYARAT_ANAK_MINIMAL}`,
      terpenuhi: anakOk,
      alasan: anakOk
        ? `Anda memiliki ${input.jumlahAnak} anak, sudah memenuhi batas minimal ${SYARAT_ANAK_MINIMAL} anak.`
        : `Jumlah anak saat ini ${input.jumlahAnak}, belum memenuhi batas minimal ${SYARAT_ANAK_MINIMAL} anak.`,
    });

    // Syarat 4 (MOP): Usia anak terkecil minimal 2 tahun
    const usiaAnak = input.usiaAnakTerkecil ?? 0;
    const anakTerkecilOk = usiaAnak >= SYARAT_USIA_ANAK_TERKECIL_MINIMAL;
    syarat.push({
      kode: "usia_anak_terkecil",
      judul: `Usia anak terkecil minimal ${SYARAT_USIA_ANAK_TERKECIL_MINIMAL} tahun`,
      terpenuhi: anakTerkecilOk,
      alasan: anakTerkecilOk
        ? `Usia anak terkecil ${usiaAnak} tahun, sudah memenuhi batas minimal ${SYARAT_USIA_ANAK_TERKECIL_MINIMAL} tahun.`
        : `Usia anak terkecil ${usiaAnak} tahun, masih di bawah batas minimal ${SYARAT_USIA_ANAK_TERKECIL_MINIMAL} tahun.`,
    });
  } else {
    // Syarat 2 (MOW): Jumlah anak minimal 2
    const anakOk = input.jumlahAnak >= SYARAT_ANAK_MINIMAL;
    syarat.push({
      kode: "jumlah_anak",
      judul: `Jumlah anak minimal ${SYARAT_ANAK_MINIMAL}`,
      terpenuhi: anakOk,
      alasan: anakOk
        ? `Anda memiliki ${input.jumlahAnak} anak, sudah memenuhi batas minimal ${SYARAT_ANAK_MINIMAL} anak.`
        : `Jumlah anak saat ini ${input.jumlahAnak}, belum memenuhi batas minimal ${SYARAT_ANAK_MINIMAL} anak.`,
    });
  }

  const memenuhiSyaratAwal = syarat.every((item) => item.terpenuhi);
  const metodeLabel =
    input.metode === "vasektomi" ? "Vasektomi (MOP)" : "Tubektomi (MOW)";

  const layananLanjutan =
    input.metode === "vasektomi"
      ? "Layanan vasektomi (MOP) dilaksanakan oleh dokter spesialis bedah urologi di rumah sakit rujukan setelah konseling dan skrining kesehatan."
      : "Layanan tubektomi (MOW) dilaksanakan oleh dokter spesialis obgyn di rumah sakit rujukan setelah konseling dan skrining kesehatan.";

  const jumlahBelum = syarat.filter((s) => !s.terpenuhi).length;

  return {
    metode: input.metode,
    metodeLabel,
    memenuhiSyaratAwal,
    statusLabel: memenuhiSyaratAwal
      ? "Memenuhi syarat awal"
      : "Belum memenuhi syarat awal",
    ringkasan: memenuhiSyaratAwal
      ? `Seluruh syarat administratif awal untuk ${metodeLabel} telah terpenuhi. Anda dapat melanjutkan ke tahap konseling dan skrining kesehatan bersama petugas KB atau Puskesmas terdekat.`
      : `Terdapat ${jumlahBelum} syarat awal untuk ${metodeLabel} yang belum terpenuhi. Anda tetap dapat berkonsultasi dengan penyuluh KB atau bidan Puskesmas untuk memilih metode KB lain yang sesuai.`,
    layananLanjutan,
    syarat,
  };
}
