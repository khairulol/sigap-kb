import { getDb, getRingkasanPendampingan, type RingkasanPendampingan } from "./db";
import { getAdminPpidSummary, type AdminPpidSummary } from "./admin-data";
import { getAdminFaskesSummaryCounts } from "./admin-faskes";
import { KELOMPOK_SASARAN_LIST, PPID_STATUS_LABEL, type KelompokSasaran, type PpidStatus } from "./constants";
import { hitungCapaian } from "./pendampingan";

export interface DashboardKecamatanCapaian {
  kecamatan: string;
  sasaran: number;
  didampingi: number;
  capaian: number;
  diBawahTarget: boolean;
}

export interface DashboardDistribusiItem {
  label: string;
  jumlah: number;
  persentase: number;
}

export interface DashboardPpidMenunggu {
  nomorTiket: string;
  kategoriPemohon: string;
  rincianInformasi: string;
  createdAt: string;
}

export type AktivitasTipe =
  | "ppid_baru"
  | "ppid_status"
  | "faskes"
  | "pendampingan"
  | "pengumuman";

export interface DashboardAktivitasItem {
  id: string;
  tipe: AktivitasTipe;
  labelTipe: string;
  judul: string;
  detail: string;
  waktu: string;
  href: string;
}

export interface DashboardPengumumanStats {
  terbit: number;
  draf: number;
  arsip: number;
  total: number;
}

export interface AdminDashboardData {
  ringkasanPendampingan: RingkasanPendampingan;
  ppidSummary: AdminPpidSummary;
  faskesCounts: { aktif: number; nonaktif: number; total: number };
  pengumumanStats: DashboardPengumumanStats;
  capaianKecamatan: DashboardKecamatanCapaian[];
  distribusiFaskesJenis: DashboardDistribusiItem[];
  distribusiFaskesKepemilikan: DashboardDistribusiItem[];
  distribusiFaskesKecamatan: DashboardDistribusiItem[];
  ppidMenungguVerifikasi: DashboardPpidMenunggu[];
  aktivitasTerbaru: DashboardAktivitasItem[];
}

function getKelompokLabel(id: KelompokSasaran): string {
  return KELOMPOK_SASARAN_LIST.find((k) => k.id === id)?.singkat ?? id;
}

function toPersentase(jumlah: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((jumlah / total) * 1000) / 10;
}

function shortenJenisLabel(jenis: string): string {
  if (jenis.toLowerCase().includes("praktik mandiri bidan")) {
    return "Praktik Mandiri Bidan";
  }
  return jenis;
}

export function getAdminDashboardData(): AdminDashboardData {
  const db = getDb();
  const ringkasanPendampingan = getRingkasanPendampingan();
  const ppidSummary = getAdminPpidSummary();
  const faskesCounts = getAdminFaskesSummaryCounts();

  // 1. Capaian pendampingan gabungan 4 kelompok per 16 kecamatan
  const kecRows = db
    .prepare(
      `SELECT kecamatan, SUM(sasaran) AS sasaran, SUM(didampingi) AS didampingi
       FROM pendampingan_kecamatan
       GROUP BY kecamatan
       ORDER BY kecamatan ASC`
    )
    .all() as { kecamatan: string; sasaran: number; didampingi: number }[];

  const capaianKecamatan: DashboardKecamatanCapaian[] = kecRows
    .map((row) => {
      const capaian = hitungCapaian(row.didampingi, row.sasaran);
      return {
        kecamatan: row.kecamatan,
        sasaran: row.sasaran,
        didampingi: row.didampingi,
        capaian,
        diBawahTarget: capaian < 70,
      };
    })
    .sort((a, b) => a.capaian - b.capaian || a.kecamatan.localeCompare(b.kecamatan, "id-ID"));

  // 2. Distribusi faskes aktif per jenis, kepemilikan, dan kecamatan
  const jenisRows = db
    .prepare(
      `SELECT jenis, COUNT(*) AS jumlah
       FROM faskes
       WHERE aktif = 1
       GROUP BY jenis
       ORDER BY jumlah DESC, jenis ASC`
    )
    .all() as { jenis: string; jumlah: number }[];

  const kepemilikanRows = db
    .prepare(
      `SELECT kepemilikan, COUNT(*) AS jumlah
       FROM faskes
       WHERE aktif = 1
       GROUP BY kepemilikan
       ORDER BY jumlah DESC, kepemilikan ASC`
    )
    .all() as { kepemilikan: string; jumlah: number }[];

  const faskesKecRows = db
    .prepare(
      `SELECT k.nama AS kecamatan, COUNT(f.id) AS jumlah
       FROM kecamatan k
       LEFT JOIN faskes f ON f.kecamatan_id = k.id AND f.aktif = 1
       GROUP BY k.id, k.nama
       ORDER BY jumlah DESC, k.nama ASC`
    )
    .all() as { kecamatan: string; jumlah: number }[];

  const totalFaskesAktif = faskesCounts.aktif;

  const distribusiFaskesJenis: DashboardDistribusiItem[] = jenisRows.map((row) => ({
    label: shortenJenisLabel(row.jenis),
    jumlah: row.jumlah,
    persentase: toPersentase(row.jumlah, totalFaskesAktif),
  }));

  const distribusiFaskesKepemilikan: DashboardDistribusiItem[] = kepemilikanRows.map((row) => ({
    label: row.kepemilikan,
    jumlah: row.jumlah,
    persentase: toPersentase(row.jumlah, totalFaskesAktif),
  }));

  const distribusiFaskesKecamatan: DashboardDistribusiItem[] = faskesKecRows.map((row) => ({
    label: row.kecamatan,
    jumlah: row.jumlah,
    persentase: toPersentase(row.jumlah, totalFaskesAktif),
  }));

  // 3. Permohonan PPID menunggu verifikasi (status = diterima)
  const ppidWaitingRows = db
    .prepare(
      `SELECT nomor_tiket, kategori_pemohon, rincian_informasi, created_at
       FROM ppid_permohonan
       WHERE status = 'diterima'
       ORDER BY id DESC
       LIMIT 5`
    )
    .all() as {
    nomor_tiket: string;
    kategori_pemohon: string;
    rincian_informasi: string;
    created_at: string;
  }[];

  const ppidMenungguVerifikasi: DashboardPpidMenunggu[] = ppidWaitingRows.map((row) => ({
    nomorTiket: row.nomor_tiket,
    kategoriPemohon: row.kategori_pemohon,
    rincianInformasi: row.rincian_informasi,
    createdAt: row.created_at,
  }));

  // 4. Statistik pengumuman
  const pengumumanCountRows = db
    .prepare("SELECT status, COUNT(*) AS jumlah FROM pengumuman GROUP BY status")
    .all() as { status: "draf" | "terbit" | "arsip"; jumlah: number }[];

  const pengumumanStats: DashboardPengumumanStats = {
    terbit: 0,
    draf: 0,
    arsip: 0,
    total: 0,
  };
  for (const row of pengumumanCountRows) {
    if (row.status in pengumumanStats) {
      pengumumanStats[row.status] = row.jumlah;
      pengumumanStats.total += row.jumlah;
    }
  }

  // 5. Aktivitas Terbaru (gabungan kronologis dari SQLite)
  const aktivitas: DashboardAktivitasItem[] = [];

  const recentPpid = db
    .prepare(
      `SELECT id, nomor_tiket, kategori_pemohon, rincian_informasi, created_at
       FROM ppid_permohonan
       ORDER BY created_at DESC
       LIMIT 4`
    )
    .all() as {
    id: number;
    nomor_tiket: string;
    kategori_pemohon: string;
    rincian_informasi: string;
    created_at: string;
  }[];

  for (const item of recentPpid) {
    aktivitas.push({
      id: `ppid-baru-${item.id}`,
      tipe: "ppid_baru",
      labelTipe: "Permohonan PPID",
      judul: `Tiket baru ${item.nomor_tiket}`,
      detail: `${item.kategori_pemohon} — ${item.rincian_informasi}`,
      waktu: item.created_at,
      href: "/admin/ppid",
    });
  }

  const recentRiwayatPpid = db
    .prepare(
      `SELECT r.id, r.status, r.catatan, r.created_at, p.nomor_tiket
       FROM ppid_riwayat r
       INNER JOIN ppid_permohonan p ON p.id = r.permohonan_id
       WHERE r.status != 'diterima'
       ORDER BY r.created_at DESC
       LIMIT 5`
    )
    .all() as {
    id: number;
    status: PpidStatus;
    catatan: string;
    created_at: string;
    nomor_tiket: string;
  }[];

  for (const item of recentRiwayatPpid) {
    aktivitas.push({
      id: `ppid-status-${item.id}`,
      tipe: "ppid_status",
      labelTipe: "Status PPID",
      judul: `${item.nomor_tiket} → ${PPID_STATUS_LABEL[item.status]}`,
      detail: item.catatan,
      waktu: item.created_at,
      href: "/admin/ppid",
    });
  }

  const recentFaskes = db
    .prepare(
      `SELECT rf.id, rf.aksi, rf.ringkasan, rf.waktu, f.nama AS nama_faskes
       FROM riwayat_faskes rf
       INNER JOIN faskes f ON f.id = rf.faskes_id
       ORDER BY rf.waktu DESC
       LIMIT 4`
    )
    .all() as {
    id: number;
    aksi: string;
    ringkasan: string;
    waktu: string;
    nama_faskes: string;
  }[];

  for (const item of recentFaskes) {
    aktivitas.push({
      id: `faskes-${item.id}`,
      tipe: "faskes",
      labelTipe: "Faskes KB",
      judul: `${item.nama_faskes} (${item.aksi})`,
      detail: item.ringkasan,
      waktu: item.waktu,
      href: "/admin/faskes",
    });
  }

  const recentPendampingan = db
    .prepare(
      `SELECT id, kecamatan, kelompok_sasaran, sasaran, didampingi, updated_at
       FROM pendampingan_kecamatan
       ORDER BY updated_at DESC
       LIMIT 3`
    )
    .all() as {
    id: number;
    kecamatan: string;
    kelompok_sasaran: KelompokSasaran;
    sasaran: number;
    didampingi: number;
    updated_at: string;
  }[];

  for (const item of recentPendampingan) {
    const pct = hitungCapaian(item.didampingi, item.sasaran).toLocaleString("id-ID", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    aktivitas.push({
      id: `pendampingan-${item.id}`,
      tipe: "pendampingan",
      labelTipe: "Pendampingan",
      judul: `Data Kec. ${item.kecamatan} (${getKelompokLabel(item.kelompok_sasaran)})`,
      detail: `Didampingi ${item.didampingi.toLocaleString("id-ID")} dari ${item.sasaran.toLocaleString("id-ID")} sasaran (${pct}%).`,
      waktu: item.updated_at,
      href: "/admin/pendampingan",
    });
  }

  const recentPengumuman = db
    .prepare(
      `SELECT id, judul, status, diubah_pada
       FROM pengumuman
       ORDER BY diubah_pada DESC
       LIMIT 3`
    )
    .all() as {
    id: number;
    judul: string;
    status: string;
    diubah_pada: string;
  }[];

  for (const item of recentPengumuman) {
    aktivitas.push({
      id: `pengumuman-${item.id}`,
      tipe: "pengumuman",
      labelTipe: "Pengumuman",
      judul: item.judul,
      detail: `Status publikasi: ${item.status}.`,
      waktu: item.diubah_pada,
      href: "/admin/pengumuman",
    });
  }

  aktivitas.sort((a, b) => b.waktu.localeCompare(a.waktu));

  return {
    ringkasanPendampingan,
    ppidSummary,
    faskesCounts,
    pengumumanStats,
    capaianKecamatan,
    distribusiFaskesJenis,
    distribusiFaskesKepemilikan,
    distribusiFaskesKecamatan,
    ppidMenungguVerifikasi,
    aktivitasTerbaru: aktivitas.slice(0, 8),
  };
}
