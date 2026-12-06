import {
  PPID_STATUS_LABEL,
  PPID_STATUS_ORDER,
  type PpidStatus,
} from "./constants";
import { buildCsvString } from "./csv-utils";
import { listAdminPpid, type AdminPpidDetail } from "./admin-data";
import { getAdminFaskesById, listAdminFaskes, type AdminFaskesDetail } from "./admin-faskes";
import { deriveLayananStatus, LAYANAN_FASKES_LIST } from "./faskes-utils";
import { PERLENGKAPAN_BAKU } from "./faskes-validation";

export interface RekapStatusRow {
  status: PpidStatus;
  label: string;
  jumlah: number;
  persentase: number;
}

export interface RekapBulanRow {
  bulanKey: string; // YYYY-MM
  labelBulan: string;
  diterima: number;
  diverifikasi: number;
  diproses: number;
  dikirim: number;
  total: number;
}

export interface PpidRekapData {
  total: number;
  perStatus: RekapStatusRow[];
  perBulan: RekapBulanRow[];
}

export interface PpidRekapItemInput {
  nomorTiket: string;
  kategoriPemohon: string;
  status: PpidStatus;
  createdAt: string;
  rincianInformasi: string;
  riwayat: { status: PpidStatus; createdAt: string }[];
}

const BULAN_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function extractBulanKey(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "0000-00";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

function formatBulanLabel(bulanKey: string): string {
  const [yearStr, monthStr] = bulanKey.split("-");
  const monthIdx = Number.parseInt(monthStr ?? "", 10) - 1;
  if (monthIdx < 0 || monthIdx > 11 || !yearStr) return bulanKey;
  return `${BULAN_ID[monthIdx]} ${yearStr}`;
}

function formatTanggalCsv(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

/**
 * Fungsi murni untuk menghitung rekap permohonan PPID per status dan per bulan.
 */
export function computePpidRekap(items: readonly PpidRekapItemInput[]): PpidRekapData {
  const total = items.length;
  const statusCounts: Record<PpidStatus, number> = {
    diterima: 0,
    diverifikasi: 0,
    diproses: 0,
    dikirim: 0,
  };

  const bulanMap = new Map<string, RekapBulanRow>();

  for (const item of items) {
    if (item.status in statusCounts) {
      statusCounts[item.status] += 1;
    }

    const bulanKey = extractBulanKey(item.createdAt);
    let bRow = bulanMap.get(bulanKey);
    if (!bRow) {
      bRow = {
        bulanKey,
        labelBulan: formatBulanLabel(bulanKey),
        diterima: 0,
        diverifikasi: 0,
        diproses: 0,
        dikirim: 0,
        total: 0,
      };
      bulanMap.set(bulanKey, bRow);
    }
    bRow[item.status] += 1;
    bRow.total += 1;
  }

  const perStatus: RekapStatusRow[] = PPID_STATUS_ORDER.map((status) => ({
    status,
    label: PPID_STATUS_LABEL[status],
    jumlah: statusCounts[status],
    persentase:
      total > 0 ? Math.round((statusCounts[status] / total) * 1000) / 10 : 0,
  }));

  const perBulan = [...bulanMap.values()].sort((a, b) =>
    b.bulanKey.localeCompare(a.bulanKey)
  );

  return { total, perStatus, perBulan };
}

/**
 * Membangun CSV daftar permohonan PPID tanpa kolom data pribadi terstruktur
 * (tanpa nama, email, nomor HP, alamat, pekerjaan, maupun NIK).
 */
export function buildPpidExportCsv(items: readonly PpidRekapItemInput[]): string {
  const headers = [
    "Nomor Tiket",
    "Kategori Pemohon",
    "Status Saat Ini",
    "Tanggal Dibuat",
    "Tanggal Diterima",
    "Tanggal Diverifikasi",
    "Tanggal Diproses",
    "Tanggal Dikirim",
    "Rincian Informasi",
  ];

  const rows = items.map((item) => {
    const stageDate = (stage: PpidStatus) => {
      const found = [...item.riwayat].reverse().find((r) => r.status === stage);
      return found ? formatTanggalCsv(found.createdAt) : "";
    };

    return [
      item.nomorTiket,
      item.kategoriPemohon,
      PPID_STATUS_LABEL[item.status],
      formatTanggalCsv(item.createdAt),
      stageDate("diterima"),
      stageDate("diverifikasi"),
      stageDate("diproses"),
      stageDate("dikirim"),
      item.rincianInformasi,
    ];
  });

  return buildCsvString(headers, rows);
}

export interface FaskesExportInput {
  nama: string;
  aktif: boolean;
  alamat: string;
  kelurahan: string;
  kecamatan: string;
  jenis: string;
  kepemilikan: string;
  lat: number;
  lng: number;
  perlengkapan: { alat: string; jumlah: number }[];
}

/**
 * Membangun CSV daftar faskes KB berisi data faskes, status, label 4 layanan,
 * dan 14 kolom jumlah alat (sebagai angka, tidak diberi awalan kutip).
 */
export function buildFaskesExportCsv(
  items: readonly FaskesExportInput[],
  onlyAktif: boolean = true
): string {
  const filtered = onlyAktif ? items.filter((f) => f.aktif) : items;

  const headers = [
    "Nama Faskes",
    "Status",
    "Alamat",
    "Kelurahan",
    "Kecamatan",
    "Jenis Faskes",
    "Kepemilikan",
    "Latitude",
    "Longitude",
    ...LAYANAN_FASKES_LIST.map((l) => `Layanan ${l.label}`),
    ...PERLENGKAPAN_BAKU.map((p) => `${p.alat} (${p.satuan})`),
  ];

  const rows = filtered.map((f) => {
    const layanan = deriveLayananStatus(f.perlengkapan);
    const alatMap = new Map(f.perlengkapan.map((p) => [p.alat, p.jumlah]));

    return [
      f.nama,
      f.aktif ? "Aktif" : "Nonaktif",
      f.alamat,
      f.kelurahan,
      f.kecamatan,
      f.jenis,
      f.kepemilikan,
      f.lat,
      f.lng,
      layanan.vasektomi ? "Ada alat" : "Tidak ada",
      layanan.tubektomi ? "Ada alat" : "Tidak ada",
      layanan.iud ? "Ada alat" : "Tidak ada",
      layanan.implan ? "Ada alat" : "Tidak ada",
      ...PERLENGKAPAN_BAKU.map((p) => Number(alatMap.get(p.alat) ?? 0)),
    ];
  });

  return buildCsvString(headers, rows);
}

export function getAdminPpidForRekap(): AdminPpidDetail[] {
  return listAdminPpid();
}

export function getAdminFaskesForExport(onlyAktif: boolean): AdminFaskesDetail[] {
  const list = listAdminFaskes(onlyAktif ? { status: "aktif" } : undefined);
  const details: AdminFaskesDetail[] = [];
  for (const item of list) {
    const full = getAdminFaskesById(item.id);
    if (full) details.push(full);
  }
  return details;
}
