#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "primadona.db");

fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA foreign_keys = OFF;");
db.exec("DROP TABLE IF EXISTS ppid_riwayat;");
db.exec("DROP TABLE IF EXISTS ppid_permohonan;");
db.exec("DROP TABLE IF EXISTS ppid_counter;");
db.exec("DROP TABLE IF EXISTS pendampingan_kecamatan;");
db.exec("DROP TABLE IF EXISTS faq_kb;");
db.exec("PRAGMA foreign_keys = ON;");
db.exec("PRAGMA journal_mode = WAL;");

db.exec(`
  CREATE TABLE pendampingan_kecamatan (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kecamatan TEXT NOT NULL,
    kelompok_sasaran TEXT NOT NULL CHECK (kelompok_sasaran IN ('catin', 'bumil', 'pasca_salin', 'baduta')),
    sasaran INTEGER NOT NULL CHECK (sasaran >= 0),
    didampingi INTEGER NOT NULL CHECK (didampingi >= 0),
    periode TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(kecamatan, kelompok_sasaran)
  );

  CREATE TABLE ppid_counter (
    tahun INTEGER PRIMARY KEY,
    last_number INTEGER NOT NULL CHECK (last_number >= 0)
  );

  CREATE TABLE ppid_permohonan (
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

  CREATE TABLE ppid_riwayat (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    permohonan_id INTEGER NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('diterima', 'diverifikasi', 'diproses', 'dikirim')),
    catatan TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (permohonan_id) REFERENCES ppid_permohonan(id) ON DELETE CASCADE
  );

  CREATE TABLE faq_kb (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kategori TEXT NOT NULL,
    pertanyaan TEXT NOT NULL,
    jawaban TEXT NOT NULL,
    kata_kunci TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

const PERIODE = "November 2026";
const NOW = new Date().toISOString();

// 16 Kecamatan resmi Kota Semarang dengan data contoh realistis
// Beberapa kecamatan sengaja berada di bawah 70% agar penanda capaian < 70% terlihat jelas
const PENDAMPINGAN_SEED = [
  ["Banyumanik", [420, 361], [580, 505], [210, 179], [920, 782]],
  ["Candisari", [260, 211], [340, 282], [130, 107], [540, 443]],
  ["Gajahmungkur", [210, 176], [280, 238], [115, 95], [460, 386]],
  ["Gayamsari", [290, 186], [390, 257], [150, 99], [610, 396]],
  ["Genuk", [480, 298], [640, 410], [240, 149], [1020, 643]],
  ["Gunungpati", [370, 281], [490, 382], [185, 141], [760, 578]],
  ["Mijen", [350, 238], [460, 308], [175, 114], [720, 475]],
  ["Ngaliyan", [490, 392], [650, 533], [245, 198], [1040, 842]],
  ["Pedurungan", [620, 508], [840, 697], [320, 262], [1350, 1107]],
  ["Semarang Barat", [510, 398], [680, 537], [260, 200], [1080, 842]],
  ["Semarang Selatan", [240, 202], [310, 264], [120, 102], [490, 412]],
  ["Semarang Tengah", [230, 193], [295, 251], [110, 92], [470, 395]],
  ["Semarang Timur", [275, 184], [360, 238], [140, 91], [570, 376]],
  ["Semarang Utara", [440, 282], [590, 378], [225, 142], [930, 586]],
  ["Tembalang", [590, 496], [790, 672], [305, 256], [1280, 1075]],
  ["Tugu", [180, 121], [235, 155], [90, 59], [375, 248]],
];

const FAQ_SEED = [
  {
    kategori: "Metode KB",
    pertanyaan: "Apa saja metode kontrasepsi (KB) yang tersedia di fasilitas kesehatan Kota Semarang?",
    jawaban:
      "Tersedia metode KB jangka pendek (Pil KB, Suntik KB 1 dan 3 bulan, Kondom) serta Metode Kontrasepsi Jangka Panjang atau MKJP (IUD/Spiral, Implan/Susuk, Vasektomi/MOP, dan Tubektomi/MOW). Konsultasikan pilihan terbaik dengan bidan atau dokter di Puskesmas terdekat.",
    kata_kunci: "metode kb kontrasepsi pil suntik kondom iud spiral implan susuk mop mow mkjp",
  },
  {
    kategori: "Biaya & BPJS",
    pertanyaan: "Apakah layanan KB di Puskesmas gratis atau ditanggung BPJS Kesehatan?",
    jawaban:
      "Layanan KB bagi peserta JKN/BPJS Kesehatan aktif tidak dipungut biaya sesuai ketentuan fasilitas kesehatan tingkat pertama (FKTP). Selain itu, pada kegiatan safari KB atau bakti sosial Disdalduk KB, tersedia layanan MKJP gratis bagi warga Kota Semarang.",
    kata_kunci: "biaya gratis bpjs jkn puskesmas bayar",
  },
  {
    kategori: "MOP & MOW",
    pertanyaan: "Apa perbedaan Vasektomi (MOP) dan Tubektomi (MOW)?",
    jawaban:
      "Vasektomi (MOP - Metode Operasi Pria) adalah kontrasepsi mantap untuk pria dengan mengikat/memotong saluran sperma melalui tindakan ringan. Tubektomi (MOW - Metode Operasi Wanita) adalah kontrasepsi mantap untuk wanita dengan menutup saluran tuba falopi. Keduanya bersifat permanen untuk pasangan yang sudah tidak ingin menambah anak.",
    kata_kunci: "mop mow vasektomi tubektomi perbedaan pria wanita permanen steril",
  },
  {
    kategori: "MOP & MOW",
    pertanyaan: "Apakah vasektomi (MOP) memengaruhi kejantanan atau gairah pria?",
    jawaban:
      "Tidak. Vasektomi tidak mengganggu hormon testosteron, kemampuan ereksi, maupun gairah seksual. Cairan mani tetap keluar saat ejakulasi, hanya saja tidak lagi mengandung sel sperma sehingga mencegah kehamilan.",
    kata_kunci: "vasektomi mop kejantanan gairah hormon efek samping",
  },
  {
    kategori: "MOP & MOW",
    pertanyaan: "Apakah tubektomi (MOW) menyebabkan menopause dini?",
    jawaban:
      "Tidak. Tubektomi hanya menutup saluran tuba falopi dan tidak mengangkat indung telur (ovarium). Siklus haid dan produksi hormon tetap berjalan normal sampai usia menopause alami.",
    kata_kunci: "tubektomi mow menopause haid hormon efek samping",
  },
  {
    kategori: "Persyaratan & Pendaftaran",
    pertanyaan: "Bagaimana cara mendaftar layanan MOP atau MOW di Kota Semarang?",
    jawaban:
      "Warga dapat melakukan pengecekan syarat awal di halaman Cek Syarat MOP/MOW, lalu menghubungi Penyuluh KB (PKB/PLKB) di kecamatan atau mendaftar melalui Puskesmas setempat untuk mendapatkan jadwal konseling medis dan rujukan rumah sakit mitra.",
    kata_kunci: "daftar pendaftaran mop mow cara puskesmas penyuluh kb",
  },
  {
    kategori: "Ibu Menyusui",
    pertanyaan: "Metode KB apa yang aman untuk ibu menyusui?",
    jawaban:
      "Ibu menyusui dapat memilih KB non-hormonal (IUD/Spiral, Kondom) atau KB hormonal khusus progestin (Pil Progestin/Minipil, Suntik 3 bulan, Implan) karena tidak mengganggu produksi ASI. Hindari pil kombinasi yang mengandung estrogen pada 6 bulan pertama menyusui.",
    kata_kunci: "menyusui asi aman pasca salin melahirkan iud implan minipil suntik 3 bulan",
  },
  {
    kategori: "Efek Samping",
    pertanyaan: "Apakah IUD (Spiral) terasa sakit saat dipasang dan bagaimana perawatannya?",
    jawaban:
      "Pemasangan IUD berlangsung cepat (sekitar 5-10 menit) dan mungkin menimbulkan rasa kram ringan sementara. Setelah pemasangan, lakukan kontrol ke bidan atau dokter sesuai jadwal (biasanya 1 bulan pascapemasangan, lalu setahun sekali).",
    kata_kunci: "iud spiral sakit pemasangan kontrol perawatan efek samping",
  },
  {
    kategori: "Efek Samping",
    pertanyaan: "Berapa lama masa perlindungan Implan (Susuk KB)?",
    jawaban:
      "Implan KB memberikan perlindungan efektif terhadap kehamilan selama 3 tahun (tergantung jenis batang implan). Jika ingin merencanakan kehamilan sebelum 3 tahun, implan dapat dilepas kapan saja oleh tenaga kesehatan terlatih dan kesuburan cepat kembali.",
    kata_kunci: "implan susuk lama 3 tahun lepas kesuburan",
  },
  {
    kategori: "Pendampingan Keluarga",
    pertanyaan: "Siapa saja yang mendapatkan pendampingan dari Tim Pendamping Keluarga (TPK)?",
    jawaban:
      "Tim Pendamping Keluarga (terdiri dari bidan, kader TP PKK, dan kader KB) mendampingi 4 kelompok sasaran untuk pencegahan stunting: Calon Pengantin (Catin), Ibu Hamil, Ibu Pasca Salin, serta Anak di Bawah 2 Tahun (Baduta).",
    kata_kunci: "tpk tim pendamping keluarga stunting catin bumil pasca salin baduta",
  },
  {
    kategori: "Calon Pengantin",
    pertanyaan: "Apa yang perlu disiapkan calon pengantin terkait pendampingan pra-nikah?",
    jawaban:
      "Calon pengantin dianjurkan melakukan pemeriksaan kesehatan dasar (tinggi/berat badan, lingkar lengan atas, kadar hemoglobin/Hb) minimal 3 bulan sebelum menikah di Puskesmas serta mengisi data pendampingan bersama kader TPK di kelurahan.",
    kata_kunci: "calon pengantin catin nikah pemeriksaan hb puskesmas",
  },
  {
    kategori: "Layanan Informasi",
    pertanyaan: "Bagaimana cara mengajukan permintaan data atau informasi publik ke Disdalduk KB?",
    jawaban:
      "Warga dapat mengisi formulir Permohonan Informasi Publik (PPID) secara daring di menu PPID pada portal ini. Setelah dikirim, Anda akan mendapatkan nomor tiket untuk memantau status permohonan secara berkala.",
    kata_kunci: "ppid informasi publik data permohonan tiket lacak",
  },
];

const PPID_SEED = [
  {
    nomor_tiket: "PPID-2026-0001",
    nama_pemohon: "Rina Kusuma Wardhani",
    kategori_pemohon: "Perorangan",
    pekerjaan: "Mahasiswa",
    email_pemohon: "rina.kusuma@contoh.id",
    telepon_pemohon: "081234560001",
    alamat_lengkap: "Jl. Prof. Soedarto No. 12, Tembalang, Kota Semarang",
    rincian_informasi: "Rekapitulasi peserta KB aktif per kecamatan di Kota Semarang tahun 2025 untuk bahan skripsi.",
    tujuan_penggunaan: "Penelitian akademik mahasiswa kesehatan masyarakat",
    cara_memperoleh: "Membaca",
    bentuk_salinan: "Softcopy",
    cara_pengiriman: "Email",
    status: "dikirim",
    catatan_admin: "Dokumen rekapitulasi telah dikirimkan dalam format PDF melalui email pemohon.",
    riwayat: [
      { status: "diterima", catatan: "Permohonan informasi publik berhasil diterima oleh sistem.", offsetDays: 9 },
      { status: "diverifikasi", catatan: "Kelengkapan permohonan telah diverifikasi oleh petugas PPID.", offsetDays: 7 },
      { status: "diproses", catatan: "Bidang Pengendalian Penduduk sedang menyiapkan rekapitulasi data.", offsetDays: 4 },
      { status: "dikirim", catatan: "Dokumen rekapitulasi telah dikirimkan dalam format PDF.", offsetDays: 1 },
    ],
  },
  {
    nomor_tiket: "PPID-2026-0002",
    nama_pemohon: "Budi Santoso",
    kategori_pemohon: "Kelompok Masyarakat",
    pekerjaan: "Ketua RW 04",
    email_pemohon: "budi.santoso@contoh.id",
    telepon_pemohon: "081398760002",
    alamat_lengkap: "Jl. Wolter Monginsidi No. 45, Genuk, Kota Semarang",
    rincian_informasi: "Jadwal pelayanan KB gratis (safari KB) untuk wilayah Kecamatan Genuk dan Pedurungan bulan Desember 2026.",
    tujuan_penggunaan: "Sosialisasi kepada warga RT/RW setempat",
    cara_memperoleh: "Melihat",
    bentuk_salinan: "Softcopy",
    cara_pengiriman: "Email",
    status: "diproses",
    catatan_admin: "Sedang menunggu konfirmasi jadwal final dari koordinator penyuluh KB kecamatan.",
    riwayat: [
      { status: "diterima", catatan: "Permohonan informasi publik berhasil diterima oleh sistem.", offsetDays: 5 },
      { status: "diverifikasi", catatan: "Permohonan memenuhi syarat layanan informasi publik.", offsetDays: 4 },
      { status: "diproses", catatan: "Sedang menunggu konfirmasi jadwal final dari koordinator wilayah.", offsetDays: 2 },
    ],
  },
  {
    nomor_tiket: "PPID-2026-0003",
    nama_pemohon: "Siti Aminah",
    kategori_pemohon: "Kelompok Masyarakat",
    pekerjaan: "Kader Posyandu",
    email_pemohon: "siti.aminah@contoh.id",
    telepon_pemohon: "085711220003",
    alamat_lengkap: "Jl. Majapahit No. 88, Pedurungan, Kota Semarang",
    rincian_informasi: "Panduan pelaksanaan tugas kader Tim Pendamping Keluarga (TPK) terbaru.",
    tujuan_penggunaan: "Bahan pembinaan kader posyandu kelurahan",
    cara_memperoleh: "Mencatat",
    bentuk_salinan: "Hardcopy",
    cara_pengiriman: "Ambil Langsung ke Kantor",
    status: "diverifikasi",
    catatan_admin: "Permohonan telah diverifikasi dan diteruskan ke bidang terkait.",
    riwayat: [
      { status: "diterima", catatan: "Permohonan informasi publik berhasil diterima oleh sistem.", offsetDays: 3 },
      { status: "diverifikasi", catatan: "Permohonan telah diverifikasi oleh petugas PPID.", offsetDays: 1 },
    ],
  },
  {
    nomor_tiket: "PPID-2026-0004",
    nama_pemohon: "Ahmad Fauzi",
    kategori_pemohon: "Lembaga",
    pekerjaan: "Peneliti LSM Kesehatan",
    email_pemohon: "ahmad.fauzi@contoh.id",
    telepon_pemohon: "082144550004",
    alamat_lengkap: "Jl. Pemuda No. 110, Semarang Tengah, Kota Semarang",
    rincian_informasi: "Ringkasan Laporan Kinerja Instansi Pemerintah (LKjIP) tahun sebelumnya.",
    tujuan_penggunaan: "Kajian keterbukaan informasi publik tingkat kota",
    cara_memperoleh: "Membaca",
    bentuk_salinan: "Softcopy",
    cara_pengiriman: "Email",
    status: "diterima",
    catatan_admin: "Menunggu antrean verifikasi petugas PPID.",
    riwayat: [
      { status: "diterima", catatan: "Permohonan informasi publik berhasil diterima oleh sistem.", offsetDays: 0 },
    ],
  },
];

const insertPendampingan = db.prepare(`
  INSERT INTO pendampingan_kecamatan (kecamatan, kelompok_sasaran, sasaran, didampingi, periode, updated_at)
  VALUES (?, ?, ?, ?, ?, ?)
`);

const kelompokKeys = ["catin", "bumil", "pasca_salin", "baduta"];
let pendampinganCount = 0;

for (const row of PENDAMPINGAN_SEED) {
  const kecamatan = row[0];
  for (let i = 0; i < kelompokKeys.length; i++) {
    const [sasaran, didampingi] = row[i + 1];
    insertPendampingan.run(kecamatan, kelompokKeys[i], sasaran, didampingi, PERIODE, NOW);
    pendampinganCount++;
  }
}

const insertFaq = db.prepare(`
  INSERT INTO faq_kb (kategori, pertanyaan, jawaban, kata_kunci, updated_at)
  VALUES (?, ?, ?, ?, ?)
`);

for (const item of FAQ_SEED) {
  insertFaq.run(item.kategori, item.pertanyaan, item.jawaban, item.kata_kunci, NOW);
}

const insertPpid = db.prepare(`
  INSERT INTO ppid_permohonan (
    nomor_tiket, nama_pemohon, kategori_pemohon, pekerjaan,
    email_pemohon, telepon_pemohon, alamat_lengkap,
    rincian_informasi, tujuan_penggunaan, cara_memperoleh,
    bentuk_salinan, cara_pengiriman, status, catatan_admin,
    created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertRiwayat = db.prepare(`
  INSERT INTO ppid_riwayat (permohonan_id, status, catatan, created_at)
  VALUES (?, ?, ?, ?)
`);

function daysAgoIso(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

for (const item of PPID_SEED) {
  const firstOffset = item.riwayat[0]?.offsetDays ?? 0;
  const lastOffset = item.riwayat[item.riwayat.length - 1]?.offsetDays ?? 0;
  const result = insertPpid.run(
    item.nomor_tiket,
    item.nama_pemohon,
    item.kategori_pemohon,
    item.pekerjaan,
    item.email_pemohon,
    item.telepon_pemohon,
    item.alamat_lengkap,
    item.rincian_informasi,
    item.tujuan_penggunaan,
    item.cara_memperoleh,
    item.bentuk_salinan,
    item.cara_pengiriman,
    item.status,
    item.catatan_admin,
    daysAgoIso(firstOffset),
    daysAgoIso(lastOffset)
  );

  const permohonanId = Number(result.lastInsertRowid);
  for (const step of item.riwayat) {
    insertRiwayat.run(permohonanId, step.status, step.catatan, daysAgoIso(step.offsetDays));
  }
}

db.prepare("INSERT INTO ppid_counter (tahun, last_number) VALUES (?, ?)").run(2026, PPID_SEED.length);

db.close();

console.log(`Seed selesai: ${DB_PATH}`);
console.log(`- Pendampingan: ${pendampinganCount} baris (16 kecamatan x 4 kelompok sasaran)`);
console.log(`- FAQ KB: ${FAQ_SEED.length} pertanyaan`);
console.log(`- Tiket PPID contoh: ${PPID_SEED.length} tiket (PPID-2026-0001 s.d. PPID-2026-0004)`);
