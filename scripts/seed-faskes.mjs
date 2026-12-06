#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import ExcelJS from "exceljs";
import {
  cleanNamaAlat,
  cleanSpaces,
  deriveLayananStatus,
  formatNamaAtauAlamat,
} from "../src/lib/faskes-utils.ts";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = process.env.PRIMADONA_DB_PATH || path.join(DATA_DIR, "primadona.db");
const EXCEL_PATH = path.join(DATA_DIR, "data-faskes-lengkap.xlsx");

const KECAMATAN_RESMI = [
  "Banyumanik",
  "Candisari",
  "Gajahmungkur",
  "Gayamsari",
  "Genuk",
  "Gunungpati",
  "Mijen",
  "Ngaliyan",
  "Pedurungan",
  "Semarang Barat",
  "Semarang Selatan",
  "Semarang Tengah",
  "Semarang Timur",
  "Semarang Utara",
  "Tembalang",
  "Tugu",
];

// Batas geografis wajar wilayah Kota Semarang
const LAT_MIN = -7.2;
const LAT_MAX = -6.85;
const LNG_MIN = 110.2;
const LNG_MAX = 110.6;

function cellToString(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "object" && "text" in value) {
    return String(value.text ?? "");
  }
  if (typeof value === "object" && "result" in value) {
    return String(value.result ?? "");
  }
  return String(value);
}

export async function seedFaskes() {
  if (!fs.existsSync(EXCEL_PATH)) {
    throw new Error(`File Excel tidak ditemukan: ${EXCEL_PATH}`);
  }

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(EXCEL_PATH);

  const sheetFaskes = workbook.getWorksheet("Faskes");
  const sheetPerlengkapan = workbook.getWorksheet("Perlengkapan");

  if (!sheetFaskes || !sheetPerlengkapan) {
    throw new Error('Lembar "Faskes" atau "Perlengkapan" tidak ditemukan di file Excel.');
  }

  const errors = [];
  const kecamatanSet = new Set(KECAMATAN_RESMI);
  const faskesList = [];
  const faskesByRawName = new Map();

  // 1. Baca lembar Faskes
  sheetFaskes.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // Header

    const rawNama = cleanSpaces(cellToString(row.getCell(1).value));
    const rawAlamat = cleanSpaces(cellToString(row.getCell(2).value));
    const rawKelurahan = cleanSpaces(cellToString(row.getCell(3).value));
    const rawKecamatan = cleanSpaces(cellToString(row.getCell(4).value));
    const rawJenis = cleanSpaces(cellToString(row.getCell(5).value));
    const rawKepemilikan = cleanSpaces(cellToString(row.getCell(6).value));
    const rawLat = cleanSpaces(cellToString(row.getCell(7).value)).replace(",", ".");
    const rawLng = cleanSpaces(cellToString(row.getCell(8).value)).replace(",", ".");

    if (!rawNama) {
      errors.push(`Baris Faskes #${rowNumber}: Nama Faskes kosong.`);
      return;
    }

    const lat = Number(rawLat);
    const lng = Number(rawLng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      errors.push(`Baris Faskes #${rowNumber} (${rawNama}): Koordinat tidak valid (${rawLat}, ${rawLng}).`);
      return;
    }
    if (lat < LAT_MIN || lat > LAT_MAX || lng < LNG_MIN || lng > LNG_MAX) {
      errors.push(
        `Baris Faskes #${rowNumber} (${rawNama}): Koordinat di luar wilayah Semarang (${lat}, ${lng}).`
      );
    }

    if (!kecamatanSet.has(rawKecamatan)) {
      errors.push(
        `Baris Faskes #${rowNumber} (${rawNama}): Kecamatan "${rawKecamatan}" tidak cocok dengan 16 kecamatan resmi Kota Semarang.`
      );
    }

    const formattedNama = formatNamaAtauAlamat(rawNama);
    const formattedAlamat = formatNamaAtauAlamat(rawAlamat);
    const formattedKelurahan = formatNamaAtauAlamat(rawKelurahan);

    const record = {
      rawNamaKey: rawNama.toLowerCase(),
      nama: formattedNama,
      alamat: formattedAlamat,
      kelurahan: formattedKelurahan,
      kecamatan: rawKecamatan,
      jenis: rawJenis,
      kepemilikan: rawKepemilikan,
      lat,
      lng,
      perlengkapan: [],
    };

    if (faskesByRawName.has(record.rawNamaKey)) {
      errors.push(`Baris Faskes #${rowNumber}: Duplikat nama faskes "${rawNama}".`);
    } else {
      faskesByRawName.set(record.rawNamaKey, record);
      faskesList.push(record);
    }
  });

  // 2. Baca lembar Perlengkapan
  let perlengkapanTotal = 0;
  let unmatchedPerlengkapan = 0;

  sheetPerlengkapan.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // Header

    const rawNamaFaskes = cleanSpaces(cellToString(row.getCell(1).value));
    const rawAlat = cleanSpaces(cellToString(row.getCell(2).value));
    const rawJumlah = cleanSpaces(cellToString(row.getCell(3).value));
    const rawSatuan = cleanSpaces(cellToString(row.getCell(4).value));

    if (!rawNamaFaskes && !rawAlat) return;

    perlengkapanTotal++;
    const target = faskesByRawName.get(rawNamaFaskes.toLowerCase());
    if (!target) {
      unmatchedPerlengkapan++;
      errors.push(
        `Baris Perlengkapan #${rowNumber}: Nama faskes "${rawNamaFaskes}" tidak ditemukan di lembar Faskes.`
      );
      return;
    }

    const jumlah = Number.parseInt(rawJumlah, 10);
    if (!Number.isInteger(jumlah) || jumlah < 0) {
      errors.push(
        `Baris Perlengkapan #${rowNumber} (${rawNamaFaskes} - ${rawAlat}): Jumlah tidak valid (${rawJumlah}).`
      );
      return;
    }

    target.perlengkapan.push({
      alat: cleanNamaAlat(rawAlat),
      jumlah,
      satuan: rawSatuan || "unit",
    });
  });

  // Validasi jumlah wajib
  if (faskesList.length !== 104) {
    errors.push(`Jumlah faskes diharapkan 104, ditemukan ${faskesList.length}.`);
  }
  if (perlengkapanTotal !== 1456) {
    errors.push(`Jumlah baris perlengkapan diharapkan 1.456, ditemukan ${perlengkapanTotal}.`);
  }

  if (errors.length > 0) {
    console.error("Validasi Excel GAGAL:");
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    throw new Error(`Import faskes dibatalkan karena ${errors.length} kesalahan validasi.`);
  }

  // 3. Simpan ke SQLite secara idempoten (HANYA menyentuh kecamatan, faskes, perlengkapan_faskes)
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA journal_mode = WAL;");

  db.exec(`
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

    CREATE INDEX IF NOT EXISTS idx_faskes_kecamatan_id ON faskes(kecamatan_id);
    CREATE INDEX IF NOT EXISTS idx_perlengkapan_faskes_id ON perlengkapan_faskes(faskes_id);
  `);

  const now = new Date().toISOString();

  db.exec("BEGIN IMMEDIATE;");
  try {
    const insertKec = db.prepare("INSERT OR IGNORE INTO kecamatan (nama) VALUES (?)");
    for (const kecNama of KECAMATAN_RESMI) {
      insertKec.run(kecNama);
    }

    const kecRows = db.prepare("SELECT id, nama FROM kecamatan").all();
    const kecIdMap = new Map(kecRows.map((r) => [r.nama, r.id]));

    // Hanya ganti data faskes & perlengkapan; tabel admin, PPID, FAQ, pendampingan TIDAK disentuh
    db.exec("DELETE FROM perlengkapan_faskes;");
    db.exec("DELETE FROM faskes;");

    const insertFaskes = db.prepare(`
      INSERT INTO faskes (nama, alamat, kelurahan, kecamatan_id, jenis, kepemilikan, lat, lng, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertPerlengkapan = db.prepare(`
      INSERT INTO perlengkapan_faskes (faskes_id, alat, jumlah, satuan)
      VALUES (?, ?, ?, ?)
    `);

    for (const item of faskesList) {
      const kecId = kecIdMap.get(item.kecamatan);
      if (!kecId) {
        throw new Error(`ID kecamatan tidak ditemukan untuk "${item.kecamatan}".`);
      }

      const res = insertFaskes.run(
        item.nama,
        item.alamat,
        item.kelurahan,
        kecId,
        item.jenis,
        item.kepemilikan,
        item.lat,
        item.lng,
        now
      );
      const faskesId = Number(res.lastInsertRowid);

      for (const alat of item.perlengkapan) {
        insertPerlengkapan.run(faskesId, alat.alat, alat.jumlah, alat.satuan);
      }
    }

    db.exec("COMMIT;");
  } catch (err) {
    db.exec("ROLLBACK;");
    db.close();
    throw err;
  }

  // 4. Verifikasi kesesuaian nama tabel kecamatan dengan pendampingan_kecamatan
  let pendampinganCheckMsg = "Tabel pendampingan_kecamatan belum ada/kosong (akan dicek setelah npm run seed).";
  const hasPendampinganTable = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='pendampingan_kecamatan'")
    .get();

  if (hasPendampinganTable) {
    const pendKec = db
      .prepare("SELECT DISTINCT kecamatan FROM pendampingan_kecamatan ORDER BY kecamatan ASC")
      .all()
      .map((r) => r.kecamatan);
    const masterKec = db
      .prepare("SELECT nama FROM kecamatan ORDER BY nama ASC")
      .all()
      .map((r) => r.nama);

    if (pendKec.length > 0) {
      const exactMatch =
        pendKec.length === masterKec.length &&
        pendKec.every((nama, idx) => nama === masterKec[idx]);
      if (!exactMatch) {
        db.close();
        throw new Error(
          `Ketidakcocokan nama kecamatan antara tabel kecamatan (${masterKec.join(", ")}) dan pendampingan_kecamatan (${pendKec.join(", ")}).`
        );
      }
      pendampinganCheckMsg = `COCOK 100% (${masterKec.length}/${pendKec.length} nama identik dengan pendampingan_kecamatan)`;
    }
  }

  // 5. Hitung ringkasan layanan dari fungsi deriveLayananStatus
  const layananCounts = { vasektomi: 0, tubektomi: 0, iud: 0, implan: 0 };
  for (const item of faskesList) {
    const status = deriveLayananStatus(item.perlengkapan);
    if (status.vasektomi) layananCounts.vasektomi++;
    if (status.tubektomi) layananCounts.tubektomi++;
    if (status.iud) layananCounts.iud++;
    if (status.implan) layananCounts.implan++;
  }

  db.close();

  console.log("=== Laporan Validasi Import Faskes KB ===");
  console.log(`- File sumber       : ${EXCEL_PATH}`);
  console.log(`- Database target   : ${DB_PATH}`);
  console.log(`- Jumlah faskes     : ${faskesList.length} (target: 104) [OK]`);
  console.log(`- Baris perlengkapan: ${perlengkapanTotal} (target: 1456, tak cocok: ${unmatchedPerlengkapan}) [OK]`);
  console.log(`- Koordinat Semarang: Semua ${faskesList.length} titik berada dalam batas Kota Semarang [OK]`);
  console.log(`- Kecocokan 16 Kec. : Semua cocok dengan 16 kecamatan resmi Kota Semarang [OK]`);
  console.log(`- Sinkron Pendamp.  : ${pendampinganCheckMsg} [OK]`);
  console.log(`- Layanan diturunkan (jumlah alat > 0):`);
  console.log(`    * Vasektomi : ${layananCounts.vasektomi} faskes (diharapkan: 19)`);
  console.log(`    * Tubektomi : ${layananCounts.tubektomi} faskes`);
  console.log(`    * IUD       : ${layananCounts.iud} faskes`);
  console.log(`    * Implan    : ${layananCounts.implan} faskes`);
  console.log("=========================================");
}

// Jalankan langsung jika dipanggil sebagai skrip utama
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
if (isMain) {
  seedFaskes().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
