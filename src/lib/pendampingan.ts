import { getDb } from "./db";
import {
  KELOMPOK_SASARAN_MAP,
  TARGET_CAPAIAN_MINIMAL,
  type KelompokSasaran,
} from "./constants";

export type UrutanPendampingan = "terendah" | "tertinggi" | "nama";

export interface PendampinganKecamatanItem {
  id: number;
  kecamatan: string;
  kelompokSasaran: KelompokSasaran;
  sasaran: number;
  didampingi: number;
  capaian: number;
  diBawahTarget: boolean;
  periode: string;
  updatedAt: string;
}

export interface RingkasanKelompok {
  kelompok: KelompokSasaran;
  labelKelompok: string;
  totalSasaran: number;
  totalDidampingi: number;
  capaianKota: number;
  kecamatanDiBawah70: number;
  totalKecamatan: number;
  periode: string;
  terakhirDiperbarui: string;
}

export interface DataDasborPendampingan {
  ringkasan: RingkasanKelompok;
  items: PendampinganKecamatanItem[];
}

export function parseKelompokSasaran(value?: string | null): KelompokSasaran {
  if (
    value === "catin" ||
    value === "bumil" ||
    value === "pasca_salin" ||
    value === "baduta"
  ) {
    return value;
  }
  return "catin";
}

export function parseUrutanPendampingan(value?: string | null): UrutanPendampingan {
  if (value === "terendah" || value === "tertinggi" || value === "nama") {
    return value;
  }
  return "terendah";
}

export function hitungCapaian(didampingi: number, sasaran: number): number {
  if (sasaran <= 0) return 0;
  return Math.round((didampingi / sasaran) * 1000) / 10;
}

export function getDataDasborPendampingan(
  kelompok: KelompokSasaran,
  urutan: UrutanPendampingan = "terendah"
): DataDasborPendampingan {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, kecamatan, kelompok_sasaran, sasaran, didampingi, periode, updated_at
       FROM pendampingan_kecamatan
       WHERE kelompok_sasaran = ?
       ORDER BY kecamatan ASC`
    )
    .all(kelompok) as {
    id: number;
    kecamatan: string;
    kelompok_sasaran: KelompokSasaran;
    sasaran: number;
    didampingi: number;
    periode: string;
    updated_at: string;
  }[];

  let totalSasaran = 0;
  let totalDidampingi = 0;
  let kecamatanDiBawah70 = 0;
  let latestUpdated = "";

  const items: PendampinganKecamatanItem[] = rows.map((row) => {
    const capaian = hitungCapaian(row.didampingi, row.sasaran);
    const diBawahTarget = capaian < TARGET_CAPAIAN_MINIMAL;

    totalSasaran += row.sasaran;
    totalDidampingi += row.didampingi;
    if (diBawahTarget) kecamatanDiBawah70++;
    if (!latestUpdated || row.updated_at > latestUpdated) {
      latestUpdated = row.updated_at;
    }

    return {
      id: row.id,
      kecamatan: row.kecamatan,
      kelompokSasaran: row.kelompok_sasaran,
      sasaran: row.sasaran,
      didampingi: row.didampingi,
      capaian,
      diBawahTarget,
      periode: row.periode,
      updatedAt: row.updated_at,
    };
  });

  if (urutan === "terendah") {
    items.sort((a, b) => a.capaian - b.capaian || a.kecamatan.localeCompare(b.kecamatan, "id"));
  } else if (urutan === "tertinggi") {
    items.sort((a, b) => b.capaian - a.capaian || a.kecamatan.localeCompare(b.kecamatan, "id"));
  } else {
    items.sort((a, b) => a.kecamatan.localeCompare(b.kecamatan, "id"));
  }

  return {
    ringkasan: {
      kelompok,
      labelKelompok: KELOMPOK_SASARAN_MAP[kelompok],
      totalSasaran,
      totalDidampingi,
      capaianKota: hitungCapaian(totalDidampingi, totalSasaran),
      kecamatanDiBawah70,
      totalKecamatan: items.length,
      periode: rows[0]?.periode ?? "Belum tersedia",
      terakhirDiperbarui: latestUpdated,
    },
    items,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildPendampinganCsv(data: DataDasborPendampingan): string {
  const header = [
    "Kecamatan",
    "Kelompok Sasaran",
    "Didampingi",
    "Sasaran",
    "Capaian (%)",
    "Status Target (>= 70%)",
    "Periode Data",
  ];

  const lines = [
    header.map(escapeCsvCell).join(","),
    ...data.items.map((item) =>
      [
        item.kecamatan,
        data.ringkasan.labelKelompok,
        item.didampingi,
        item.sasaran,
        item.capaian.toFixed(1),
        item.diBawahTarget ? "Di bawah 70%" : "Memenuhi target",
        item.periode,
      ]
        .map(escapeCsvCell)
        .join(",")
    ),
  ];

  // Tambahkan UTF-8 BOM agar rapi dibuka di Microsoft Excel
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}
