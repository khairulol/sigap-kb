import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = process.env.PRIMADONA_DB_PATH || path.join(DATA_DIR, "primadona.db");

function addDaysIso(baseDate, deltaDays) {
  const dt = new Date(baseDate.getTime());
  dt.setDate(dt.getDate() + deltaDays);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function seedPengumumanIfEmpty(db) {
  db.exec(`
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

  const countRow = db.prepare("SELECT COUNT(*) AS total FROM pengumuman").get();
  if (countRow && countRow.total > 0) {
    return { skipped: true, existing: countRow.total, inserted: 0 };
  }

  const today = new Date();
  const nowIso = today.toISOString();

  const items = [
    {
      slug: "panduan-persiapan-kunjungan-pelayanan-kb-di-faskes-mitra",
      judul: "Panduan Persiapan Kunjungan Pelayanan KB di Faskes Mitra",
      ringkasan:
        "Ringkasan dokumen umum dan langkah persiapan sebelum warga mendatangi fasilitas kesehatan untuk konsultasi atau pelayanan KB.",
      isi: [
        "Warga yang berencana mengikuti konsultasi atau pelayanan KB di fasilitas kesehatan mitra dianjurkan menyiapkan identitas diri yang berlaku serta kartu kepesertaan jaminan kesehatan bila dimiliki.",
        "Sebelum datang ke lokasi, warga dapat mengecek daftar faskes terdekat pada halaman Peta Faskes KB untuk mengetahui jenis fasilitas dan catatan perlengkapan alat yang tersedia.",
        "Karena jadwal praktik petugas dapat berbeda di setiap fasilitas kesehatan, warga disarankan melakukan konfirmasi jadwal layanan terlebih dahulu melalui faskes tujuan.",
      ].join("\n\n"),
      kategori: "pengumuman",
      status: "terbit",
      disematkan: 1,
      tanggal_terbit: addDaysIso(today, -2),
      tanggal_berakhir: addDaysIso(today, 45),
      tanggal_kegiatan: null,
      lokasi_kegiatan: null,
    },
    {
      slug: "agenda-sosialisasi-pendampingan-keluarga-tingkat-kecamatan",
      judul: "Agenda Sosialisasi Pendampingan Keluarga Tingkat Kecamatan",
      ringkasan:
        "Pertemuan koordinasi dan sosialisasi materi pendampingan keluarga bagi kader serta warga mengenai kesehatan ibu dan anak.",
      isi: [
        "Kegiatan sosialisasi ini membahas alur pendampingan keluarga bagi calon pengantin, ibu hamil, ibu pasca salin, dan keluarga dengan anak di bawah dua tahun.",
        "Peserta akan mendapatkan penjelasan mengenai manfaat skrining awal, pencegahan stunting sejak masa persiapan pernikahan, serta cara mengakses informasi layanan KB secara mandiri.",
        "Informasi teknis pelaksanaan dan pembagian sesi akan disampaikan oleh petugas lapangan di wilayah masing-masing menjelang hari kegiatan.",
      ].join("\n\n"),
      kategori: "agenda",
      status: "terbit",
      disematkan: 0,
      tanggal_terbit: addDaysIso(today, -1),
      tanggal_berakhir: addDaysIso(today, 20),
      tanggal_kegiatan: addDaysIso(today, 6),
      lokasi_kegiatan: "Aula pertemuan kecamatan setempat",
    },
    {
      slug: "informasi-layanan-konseling-metode-kontrasepsi-jangka-panjang",
      judul: "Informasi Layanan Konseling Metode Kontrasepsi Jangka Panjang",
      ringkasan:
        "Penjelasan umum mengenai layanan konseling sebelum memilih metode kontrasepsi jangka panjang seperti IUD, implan, MOP, dan MOW.",
      isi: [
        "Konseling sebelum pelayanan bertujuan membantu pasangan usia subur memahami pilihan metode kontrasepsi yang paling sesuai dengan kondisi kesehatan dan rencana keluarga.",
        "Untuk layanan kontrasepsi mantap seperti vasektomi dan tubektomi, warga dapat mencoba fitur Cek Syarat MOP/MOW di portal ini sebagai gambaran persyaratan awal sebelum skrining langsung bersama tenaga kesehatan.",
        "Seluruh keputusan medis tetap ditetapkan setelah pemeriksaan langsung oleh dokter atau bidan di fasilitas kesehatan.",
      ].join("\n\n"),
      kategori: "layanan",
      status: "terbit",
      disematkan: 0,
      tanggal_terbit: addDaysIso(today, -4),
      tanggal_berakhir: addDaysIso(today, 60),
      tanggal_kegiatan: null,
      lokasi_kegiatan: null,
    },
    {
      slug: "draf-evaluasi-berkala-materi-edukasi-keluarga-berencana",
      judul: "Draf Evaluasi Berkala Materi Edukasi Keluarga Berencana",
      ringkasan:
        "Catatan internal penyusunan pembaruan materi edukasi warga sebelum diterbitkan pada halaman pengumuman publik.",
      isi: [
        "Dokumen ini merupakan draf internal untuk meninjau ulang kelengkapan materi edukasi layanan KB dan alur permohonan informasi publik.",
        "Pengumuman berstatus draf tidak ditampilkan kepada pengunjung publik hingga petugas mengubah statusnya menjadi terbit melalui panel admin.",
      ].join("\n\n"),
      kategori: "pengumuman",
      status: "draf",
      disematkan: 0,
      tanggal_terbit: addDaysIso(today, 0),
      tanggal_berakhir: null,
      tanggal_kegiatan: null,
      lokasi_kegiatan: null,
    },
  ];

  const insertStmt = db.prepare(
    `INSERT INTO pengumuman (
      slug, judul, ringkasan, isi, kategori, status, disematkan,
      tanggal_terbit, tanggal_berakhir, tanggal_kegiatan, lokasi_kegiatan,
      dibuat_pada, diubah_pada
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  db.exec("BEGIN IMMEDIATE");
  try {
    for (const item of items) {
      insertStmt.run(
        item.slug,
        item.judul,
        item.ringkasan,
        item.isi,
        item.kategori,
        item.status,
        item.disematkan,
        item.tanggal_terbit,
        item.tanggal_berakhir,
        item.tanggal_kegiatan,
        item.lokasi_kegiatan,
        nowIso,
        nowIso
      );
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  return { skipped: false, existing: 0, inserted: items.length };
}

function main() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA journal_mode = WAL;");

  try {
    const result = seedPengumumanIfEmpty(db);
    if (result.skipped) {
      console.log(
        `[seed:pengumuman] Tabel pengumuman sudah berisi ${result.existing} data. Dilewati agar data yang ada tidak berubah.`
      );
    } else {
      console.log(
        `[seed:pengumuman] Berhasil menambahkan ${result.inserted} pengumuman contoh ke ${DB_PATH} tanpa menyentuh tabel lain.`
      );
    }
  } finally {
    db.close();
  }
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));

if (isDirectRun) {
  main();
}
