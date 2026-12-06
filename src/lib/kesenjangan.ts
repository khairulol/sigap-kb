import { getDb } from "./db";
import { KECAMATAN_SEMARANG, TARGET_CAPAIAN_MINIMAL } from "./constants";
import {
  deriveLayananStatus,
  type LayananFaskesId,
  type PerlengkapanMinimal,
} from "./faskes-utils";
import { hitungCapaian } from "./pendampingan";

export type UrutanKesenjangan = "nama" | "faskes" | "capaian";
export type FilterLayananKesenjangan = "semua" | LayananFaskesId;

export interface FaskesKesenjanganInput {
  kecamatan: string;
  aktif: boolean;
  perlengkapan: PerlengkapanMinimal[];
}

export interface PendampinganKesenjanganInput {
  kecamatan: string;
  sasaran: number;
  didampingi: number;
  periode: string;
}

export interface KesenjanganKecamatanRow {
  kecamatan: string;
  jumlahFaskes: number;
  vasektomi: number;
  tubektomi: number;
  iud: number;
  implan: number;
  totalSasaran: number;
  totalDidampingi: number;
  capaianPendampingan: number;
  diBawah70: boolean;
  periode: string;
}

export interface RingkasanBelumTercatat {
  vasektomi: number;
  tubektomi: number;
  iud: number;
  implan: number;
  totalKecamatan: number;
}

export interface DataKesenjangan {
  ringkasan: RingkasanBelumTercatat;
  rows: KesenjanganKecamatanRow[];
  totalBarisSebelumFilter: number;
  urut: UrutanKesenjangan;
  layanan: FilterLayananKesenjangan;
  periodePendampingan: string;
}

export function parseUrutanKesenjangan(raw?: string | null): UrutanKesenjangan {
  if (raw === "nama" || raw === "faskes" || raw === "capaian") {
    return raw;
  }
  return "nama";
}

export function parseFilterLayananKesenjangan(
  raw?: string | null
): FilterLayananKesenjangan {
  if (
    raw === "vasektomi" ||
    raw === "tubektomi" ||
    raw === "iud" ||
    raw === "implan"
  ) {
    return raw;
  }
  return "semua";
}

/**
 * Fungsi murni untuk menghitung matriks kesenjangan alat layanan KB
 * dan capaian pendampingan gabungan 4 kelompok per kecamatan.
 * - Hanya menghitung faskes dengan aktif === true.
 * - Memakai deriveLayananStatus (alat berjumlah 0 tidak dihitung).
 * - Kecamatan tanpa faskes tetap muncul dengan nilai 0.
 */
export function computeKesenjanganData(params: {
  kecamatanList: readonly string[];
  faskesList: readonly FaskesKesenjanganInput[];
  pendampinganList: readonly PendampinganKesenjanganInput[];
  urut?: UrutanKesenjangan;
  layanan?: FilterLayananKesenjangan;
}): DataKesenjangan {
  const urut = params.urut ?? "nama";
  const layanan = params.layanan ?? "semua";

  const accMap = new Map<string, KesenjanganKecamatanRow>();
  for (const kec of params.kecamatanList) {
    accMap.set(kec, {
      kecamatan: kec,
      jumlahFaskes: 0,
      vasektomi: 0,
      tubektomi: 0,
      iud: 0,
      implan: 0,
      totalSasaran: 0,
      totalDidampingi: 0,
      capaianPendampingan: 0,
      diBawah70: false,
      periode: "Belum tersedia",
    });
  }

  // Hitung faskes aktif & alat layanan (mengabaikan faskes nonaktif)
  for (const f of params.faskesList) {
    if (!f.aktif) continue;
    const target = accMap.get(f.kecamatan);
    if (!target) continue;

    target.jumlahFaskes += 1;
    const status = deriveLayananStatus(f.perlengkapan);
    if (status.vasektomi) target.vasektomi += 1;
    if (status.tubektomi) target.tubektomi += 1;
    if (status.iud) target.iud += 1;
    if (status.implan) target.implan += 1;
  }

  // Gabungkan 4 kelompok sasaran pendampingan per kecamatan
  let periodeTerbaru = "Belum tersedia";
  for (const p of params.pendampinganList) {
    const target = accMap.get(p.kecamatan);
    if (!target) continue;
    target.totalSasaran += p.sasaran;
    target.totalDidampingi += p.didampingi;
    if (p.periode) {
      target.periode = p.periode;
      periodeTerbaru = p.periode;
    }
  }

  const allRows: KesenjanganKecamatanRow[] = [];
  const ringkasan: RingkasanBelumTercatat = {
    vasektomi: 0,
    tubektomi: 0,
    iud: 0,
    implan: 0,
    totalKecamatan: params.kecamatanList.length,
  };

  for (const row of accMap.values()) {
    row.capaianPendampingan = hitungCapaian(row.totalDidampingi, row.totalSasaran);
    row.diBawah70 =
      row.totalSasaran > 0
        ? row.capaianPendampingan < TARGET_CAPAIAN_MINIMAL
        : true;

    if (row.vasektomi === 0) ringkasan.vasektomi += 1;
    if (row.tubektomi === 0) ringkasan.tubektomi += 1;
    if (row.iud === 0) ringkasan.iud += 1;
    if (row.implan === 0) ringkasan.implan += 1;

    allRows.push(row);
  }

  // Filter layanan: tampilkan kecamatan yang belum tercatat memiliki faskes beralat layanan terpilih
  const filteredRows =
    layanan === "semua"
      ? [...allRows]
      : allRows.filter((row) => row[layanan] === 0);

  // Pengurutan
  if (urut === "faskes") {
    filteredRows.sort(
      (a, b) =>
        a.jumlahFaskes - b.jumlahFaskes ||
        a.kecamatan.localeCompare(b.kecamatan, "id")
    );
  } else if (urut === "capaian") {
    filteredRows.sort(
      (a, b) =>
        a.capaianPendampingan - b.capaianPendampingan ||
        a.kecamatan.localeCompare(b.kecamatan, "id")
    );
  } else {
    filteredRows.sort((a, b) => a.kecamatan.localeCompare(b.kecamatan, "id"));
  }

  return {
    ringkasan,
    rows: filteredRows,
    totalBarisSebelumFilter: allRows.length,
    urut,
    layanan,
    periodePendampingan: periodeTerbaru,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildKesenjanganCsv(data: DataKesenjangan): string {
  const header = [
    "Kecamatan",
    "Jumlah Faskes Aktif",
    "Faskes Beralat Vasektomi",
    "Faskes Beralat Tubektomi",
    "Faskes Beralat IUD",
    "Faskes Beralat Implan",
    "Didampingi (4 Kelompok)",
    "Sasaran (4 Kelompok)",
    "Capaian Pendampingan (%)",
    "Status Capaian",
    "Periode Pendampingan",
  ];

  const lines = [
    header.map(escapeCsvCell).join(","),
    ...data.rows.map((r) =>
      [
        r.kecamatan,
        r.jumlahFaskes,
        r.vasektomi === 0 ? "Belum tercatat (0)" : r.vasektomi,
        r.tubektomi === 0 ? "Belum tercatat (0)" : r.tubektomi,
        r.iud === 0 ? "Belum tercatat (0)" : r.iud,
        r.implan === 0 ? "Belum tercatat (0)" : r.implan,
        r.totalDidampingi,
        r.totalSasaran,
        r.capaianPendampingan.toFixed(1),
        r.diBawah70 ? "Di bawah 70%" : "Memenuhi target",
        r.periode,
      ]
        .map(escapeCsvCell)
        .join(",")
    ),
  ];

  return `\uFEFF${lines.join("\r\n")}\r\n`;
}

export function getDataKesenjangan(
  urut: UrutanKesenjangan = "nama",
  layanan: FilterLayananKesenjangan = "semua"
): DataKesenjangan {
  const db = getDb();

  const kecRows = db
    .prepare("SELECT nama FROM kecamatan ORDER BY nama ASC")
    .all() as { nama: string }[];
  const kecamatanList =
    kecRows.length > 0 ? kecRows.map((r) => r.nama) : KECAMATAN_SEMARANG;

  const faskesRows = db
    .prepare(
      `SELECT f.id, k.nama AS kecamatan, f.aktif
       FROM faskes f
       INNER JOIN kecamatan k ON k.id = f.kecamatan_id
       WHERE f.aktif = 1`
    )
    .all() as { id: number; kecamatan: string; aktif: number }[];

  const alatRows = db
    .prepare(
      `SELECT pf.faskes_id, pf.alat, pf.jumlah
       FROM perlengkapan_faskes pf
       INNER JOIN faskes f ON f.id = pf.faskes_id
       WHERE f.aktif = 1`
    )
    .all() as { faskes_id: number; alat: string; jumlah: number }[];

  const alatMap = new Map<number, PerlengkapanMinimal[]>();
  for (const a of alatRows) {
    let list = alatMap.get(a.faskes_id);
    if (!list) {
      list = [];
      alatMap.set(a.faskes_id, list);
    }
    list.push({ alat: a.alat, jumlah: a.jumlah });
  }

  const faskesList: FaskesKesenjanganInput[] = faskesRows.map((f) => ({
    kecamatan: f.kecamatan,
    aktif: f.aktif === 1,
    perlengkapan: alatMap.get(f.id) ?? [],
  }));

  const pendampinganRows = db
    .prepare(
      `SELECT kecamatan, sasaran, didampingi, periode
       FROM pendampingan_kecamatan`
    )
    .all() as {
    kecamatan: string;
    sasaran: number;
    didampingi: number;
    periode: string;
  }[];

  return computeKesenjanganData({
    kecamatanList,
    faskesList,
    pendampinganList: pendampinganRows,
    urut,
    layanan,
  });
}
