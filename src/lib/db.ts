import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { KelompokSasaran } from "./constants";

const DEFAULT_DATA_DIR = path.join(process.cwd(), "data");
const DEFAULT_DB_PATH = path.join(DEFAULT_DATA_DIR, "primadona.db");

let dbInstance: DatabaseSync | null = null;
let currentDbPath: string | null = null;

function ensureSchema(db: DatabaseSync) {
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec(`
    CREATE TABLE IF NOT EXISTS pendampingan_kecamatan (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kecamatan TEXT NOT NULL,
      kelompok_sasaran TEXT NOT NULL CHECK (kelompok_sasaran IN ('catin', 'bumil', 'pasca_salin', 'baduta')),
      sasaran INTEGER NOT NULL CHECK (sasaran >= 0),
      didampingi INTEGER NOT NULL CHECK (didampingi >= 0),
      periode TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(kecamatan, kelompok_sasaran)
    );

    CREATE TABLE IF NOT EXISTS ppid_counter (
      tahun INTEGER PRIMARY KEY,
      last_number INTEGER NOT NULL CHECK (last_number >= 0)
    );

    CREATE TABLE IF NOT EXISTS ppid_permohonan (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nomor_tiket TEXT NOT NULL UNIQUE,
      nama_pemohon TEXT NOT NULL,
      kategori_pemohon TEXT NOT NULL,
      pekerjaan TEXT NOT NULL,
      email_pemohon TEXT NOT NULL,
      telepon_pemohon TEXT NOT NULL,
      alamat_lengkap TEXT NOT NULL,
      rincian_informasi TEXT NOT NULL,
      tujuan_penggunaan TEXT NOT NULL,
      cara_memperoleh TEXT NOT NULL,
      bentuk_salinan TEXT NOT NULL,
      cara_pengiriman TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('diterima', 'diverifikasi', 'diproses', 'dikirim')) DEFAULT 'diterima',
      catatan_admin TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ppid_riwayat (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      permohonan_id INTEGER NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('diterima', 'diverifikasi', 'diproses', 'dikirim')),
      catatan TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (permohonan_id) REFERENCES ppid_permohonan(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifikasi_simulasi (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      permohonan_id INTEGER NOT NULL,
      kanal TEXT NOT NULL,
      tujuan_samar TEXT NOT NULL,
      subjek TEXT NOT NULL,
      isi TEXT NOT NULL,
      waktu TEXT NOT NULL,
      FOREIGN KEY (permohonan_id) REFERENCES ppid_permohonan(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_notifikasi_simulasi_permohonan_id ON notifikasi_simulasi(permohonan_id);

    CREATE TABLE IF NOT EXISTS faq_kb (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kategori TEXT NOT NULL,
      pertanyaan TEXT NOT NULL,
      jawaban TEXT NOT NULL,
      kata_kunci TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS kecamatan (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS faskes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama TEXT NOT NULL,
      alamat TEXT NOT NULL,
      kelurahan TEXT NOT NULL,
      kecamatan_id INTEGER NOT NULL,
      jenis TEXT NOT NULL,
      kepemilikan TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      aktif INTEGER NOT NULL DEFAULT 1 CHECK (aktif IN (0, 1)),
      updated_at TEXT NOT NULL,
      FOREIGN KEY (kecamatan_id) REFERENCES kecamatan(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS perlengkapan_faskes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      faskes_id INTEGER NOT NULL,
      alat TEXT NOT NULL,
      jumlah INTEGER NOT NULL CHECK (jumlah >= 0),
      satuan TEXT NOT NULL,
      FOREIGN KEY (faskes_id) REFERENCES faskes(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS riwayat_faskes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      faskes_id INTEGER NOT NULL,
      aksi TEXT NOT NULL CHECK (aksi IN ('tambah', 'ubah', 'nonaktifkan', 'aktifkan')),
      ringkasan TEXT NOT NULL,
      waktu TEXT NOT NULL,
      FOREIGN KEY (faskes_id) REFERENCES faskes(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_faskes_kecamatan_id ON faskes(kecamatan_id);
    CREATE INDEX IF NOT EXISTS idx_perlengkapan_faskes_id ON perlengkapan_faskes(faskes_id);
    CREATE INDEX IF NOT EXISTS idx_riwayat_faskes_id ON riwayat_faskes(faskes_id);

    CREATE TABLE IF NOT EXISTS pengumuman (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      judul TEXT NOT NULL,
      ringkasan TEXT NOT NULL,
      isi TEXT NOT NULL,
      kategori TEXT NOT NULL CHECK (kategori IN ('pengumuman', 'agenda', 'layanan')),
      status TEXT NOT NULL CHECK (status IN ('draf', 'terbit', 'arsip')) DEFAULT 'draf',
      disematkan INTEGER NOT NULL DEFAULT 0 CHECK (disematkan IN (0, 1)),
      tanggal_terbit TEXT NOT NULL,
      tanggal_berakhir TEXT,
      tanggal_kegiatan TEXT,
      lokasi_kegiatan TEXT,
      dibuat_pada TEXT NOT NULL,
      diubah_pada TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_pengumuman_status_terbit ON pengumuman(status, disematkan, tanggal_terbit);
    CREATE INDEX IF NOT EXISTS idx_pengumuman_kategori_kegiatan ON pengumuman(kategori, tanggal_kegiatan);
  `);

  // Migrasi aman bagi database lokal yang dibuat sebelum kolom faskes.aktif ditambahkan
  const faskesCols = db.prepare("PRAGMA table_info(faskes)").all() as { name: string }[];
  if (!faskesCols.some((c) => c.name === "aktif")) {
    db.exec("ALTER TABLE faskes ADD COLUMN aktif INTEGER NOT NULL DEFAULT 1 CHECK (aktif IN (0, 1));");
  }
}

export function getDb(): DatabaseSync {
  const targetPath = process.env.PRIMADONA_DB_PATH || DEFAULT_DB_PATH;
  if (!dbInstance || currentDbPath !== targetPath) {
    if (dbInstance) {
      dbInstance.close();
    }
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    dbInstance = new DatabaseSync(targetPath);
    currentDbPath = targetPath;
    ensureSchema(dbInstance);
  }
  return dbInstance;
}

export function closeDb(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
    currentDbPath = null;
  }
}

export interface RingkasanPendampingan {
  totalKecamatan: number;
  totalSasaran: number;
  totalDidampingi: number;
  rataRataCapaian: number;
  kecamatanDiBawah70: number;
  periode: string;
}

export interface PendampinganRow {
  id: number;
  kecamatan: string;
  kelompok_sasaran: KelompokSasaran;
  sasaran: number;
  didampingi: number;
  periode: string;
  updated_at: string;
}

export function getRingkasanPendampingan(): RingkasanPendampingan {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT kecamatan, SUM(sasaran) AS sasaran, SUM(didampingi) AS didampingi, MAX(periode) AS periode
       FROM pendampingan_kecamatan
       GROUP BY kecamatan`
    )
    .all() as { kecamatan: string; sasaran: number; didampingi: number; periode: string }[];

  if (rows.length === 0) {
    return {
      totalKecamatan: 0,
      totalSasaran: 0,
      totalDidampingi: 0,
      rataRataCapaian: 0,
      kecamatanDiBawah70: 0,
      periode: "Belum tersedia",
    };
  }

  let totalSasaran = 0;
  let totalDidampingi = 0;
  let kecamatanDiBawah70 = 0;

  for (const row of rows) {
    totalSasaran += row.sasaran;
    totalDidampingi += row.didampingi;
    const capaian = row.sasaran > 0 ? (row.didampingi / row.sasaran) * 100 : 0;
    if (capaian < 70) {
      kecamatanDiBawah70++;
    }
  }

  const rataRataCapaian =
    totalSasaran > 0 ? Math.round((totalDidampingi / totalSasaran) * 1000) / 10 : 0;

  return {
    totalKecamatan: rows.length,
    totalSasaran,
    totalDidampingi,
    rataRataCapaian,
    kecamatanDiBawah70,
    periode: rows[0].periode || "Belum tersedia",
  };
}
