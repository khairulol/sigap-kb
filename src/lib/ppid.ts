import { getDb } from "./db";
import type { PpidStatus } from "./constants";
import {
  formatNomorTiket,
  normalizeNomorTiket,
  type ValidatedPpidPayload,
} from "./ppid-validation";
import { buildNotifikasiSimulasi } from "./notifikasi-simulasi";

export interface PublicPpidRiwayatItem {
  status: PpidStatus;
  catatan: string;
  createdAt: string;
}

/**
 * Representasi publik permohonan PPID.
 * Tidak memuat data pribadi pemohon (nama, email, HP, alamat, pekerjaan, NIK).
 */
export interface PublicPpidDetail {
  nomorTiket: string;
  rincianInformasi: string;
  tujuanPenggunaan: string;
  caraMemperoleh: string;
  bentukSalinan: string;
  caraPengiriman: string;
  status: PpidStatus;
  catatanAdmin: string;
  createdAt: string;
  updatedAt: string;
  riwayat: PublicPpidRiwayatItem[];
}

export function createPpidPermohonan(
  payload: ValidatedPpidPayload,
  tahun: number = new Date().getFullYear()
): PublicPpidDetail {
  const db = getDb();
  const now = new Date().toISOString();

  // Transaksi BEGIN IMMEDIATE mengunci penulisan sejak awal sehingga dua
  // pengiriman bersamaan tidak mungkin menghasilkan nomor tiket yang sama.
  db.exec("BEGIN IMMEDIATE;");
  try {
    const existingCounter = db
      .prepare("SELECT last_number FROM ppid_counter WHERE tahun = ?")
      .get(tahun) as { last_number: number } | undefined;

    let nextNumber: number;
    if (existingCounter) {
      nextNumber = existingCounter.last_number + 1;
      db.prepare("UPDATE ppid_counter SET last_number = ? WHERE tahun = ?").run(
        nextNumber,
        tahun
      );
    } else {
      // Sinkronkan dengan tiket tertinggi yang sudah ada pada tahun tersebut (jika ada)
      const prefix = `PPID-${tahun}-`;
      const maxRow = db
        .prepare(
          `SELECT nomor_tiket FROM ppid_permohonan
           WHERE nomor_tiket LIKE ?
           ORDER BY id DESC LIMIT 1`
        )
        .get(`${prefix}%`) as { nomor_tiket: string } | undefined;

      const lastExisting = maxRow
        ? Number.parseInt(maxRow.nomor_tiket.slice(prefix.length), 10) || 0
        : 0;
      nextNumber = lastExisting + 1;
      db.prepare("INSERT INTO ppid_counter (tahun, last_number) VALUES (?, ?)").run(
        tahun,
        nextNumber
      );
    }

    const nomorTiket = formatNomorTiket(tahun, nextNumber);
    const catatanAwal = "Permohonan informasi publik berhasil diterima oleh sistem.";

    const insertResult = db
      .prepare(
        `INSERT INTO ppid_permohonan (
          nomor_tiket, nama_pemohon, kategori_pemohon, pekerjaan,
          email_pemohon, telepon_pemohon, alamat_lengkap,
          rincian_informasi, tujuan_penggunaan, cara_memperoleh,
          bentuk_salinan, cara_pengiriman, status, catatan_admin,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'diterima', ?, ?, ?)`
      )
      .run(
        nomorTiket,
        payload.namaLengkap,
        payload.kategoriPemohon,
        payload.pekerjaan,
        payload.email,
        payload.telepon,
        payload.alamatLengkap,
        payload.rincianInformasi,
        payload.tujuanPenggunaan,
        payload.caraMemperoleh,
        payload.bentukSalinan,
        payload.caraPengiriman,
        catatanAwal,
        now,
        now
      );

    const permohonanId = Number(insertResult.lastInsertRowid);
    db.prepare(
      `INSERT INTO ppid_riwayat (permohonan_id, status, catatan, created_at)
       VALUES (?, 'diterima', ?, ?)`
    ).run(permohonanId, catatanAwal, now);

    const notif = buildNotifikasiSimulasi({
      nomorTiket,
      statusBaru: "diterima",
      catatanAdmin: catatanAwal,
      caraPengiriman: payload.caraPengiriman,
      emailPemohon: payload.email,
    });
    db.prepare(
      `INSERT INTO notifikasi_simulasi (permohonan_id, kanal, tujuan_samar, subjek, isi, waktu)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(permohonanId, notif.kanal, notif.tujuanSamar, notif.subjek, notif.isi, now);

    db.exec("COMMIT;");

    return {
      nomorTiket,
      rincianInformasi: payload.rincianInformasi,
      tujuanPenggunaan: payload.tujuanPenggunaan,
      caraMemperoleh: payload.caraMemperoleh,
      bentukSalinan: payload.bentukSalinan,
      caraPengiriman: payload.caraPengiriman,
      status: "diterima",
      catatanAdmin: catatanAwal,
      createdAt: now,
      updatedAt: now,
      riwayat: [
        {
          status: "diterima",
          catatan: catatanAwal,
          createdAt: now,
        },
      ],
    };
  } catch (error) {
    db.exec("ROLLBACK;");
    throw error;
  }
}

export function getPublicPpidByTiket(rawTiket: string): PublicPpidDetail | null {
  const db = getDb();
  const nomorTiket = normalizeNomorTiket(rawTiket);

  // Hanya mengambil kolom non-pribadi (tidak mengambil nama, email, HP, alamat, pekerjaan)
  const row = db
    .prepare(
      `SELECT id, nomor_tiket, rincian_informasi, tujuan_penggunaan,
              cara_memperoleh, bentuk_salinan, cara_pengiriman,
              status, catatan_admin, created_at, updated_at
       FROM ppid_permohonan
       WHERE nomor_tiket = ?`
    )
    .get(nomorTiket) as
    | {
        id: number;
        nomor_tiket: string;
        rincian_informasi: string;
        tujuan_penggunaan: string;
        cara_memperoleh: string;
        bentuk_salinan: string;
        cara_pengiriman: string;
        status: PpidStatus;
        catatan_admin: string;
        created_at: string;
        updated_at: string;
      }
    | undefined;

  if (!row) return null;

  const riwayatRows = db
    .prepare(
      `SELECT status, catatan, created_at
       FROM ppid_riwayat
       WHERE permohonan_id = ?
       ORDER BY id ASC`
    )
    .all(row.id) as { status: PpidStatus; catatan: string; created_at: string }[];

  return {
    nomorTiket: row.nomor_tiket,
    rincianInformasi: row.rincian_informasi,
    tujuanPenggunaan: row.tujuan_penggunaan,
    caraMemperoleh: row.cara_memperoleh,
    bentukSalinan: row.bentuk_salinan,
    caraPengiriman: row.cara_pengiriman,
    status: row.status,
    catatanAdmin: row.catatan_admin,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    riwayat: riwayatRows.map((item) => ({
      status: item.status,
      catatan: item.catatan,
      createdAt: item.created_at,
    })),
  };
}
