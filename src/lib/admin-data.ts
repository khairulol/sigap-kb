import { getDb } from "./db";
import {
  PPID_STATUS_LABEL,
  PPID_STATUS_ORDER,
  type KelompokSasaran,
  type PpidStatus,
} from "./constants";
import { normalizeNomorTiket } from "./ppid-validation";
import { hitungCapaian } from "./pendampingan";
import type { PublicPpidRiwayatItem } from "./ppid";
import { buildNotifikasiSimulasi } from "./notifikasi-simulasi";

export interface NotifikasiSimulasiItem {
  id: number;
  kanal: string;
  tujuanSamar: string;
  subjek: string;
  isi: string;
  waktu: string;
}

export interface AdminPpidSummary {
  diterima: number;
  diverifikasi: number;
  diproses: number;
  dikirim: number;
  total: number;
}

/**
 * Detail lengkap permohonan PPID khusus untuk admin (termasuk data kontak contoh).
 * TIDAK BOLEH digunakan di halaman atau API publik.
 */
export interface AdminPpidDetail {
  id: number;
  nomorTiket: string;
  namaPemohon: string;
  kategoriPemohon: string;
  pekerjaan: string;
  emailPemohon: string;
  teleponPemohon: string;
  alamatLengkap: string;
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
  notifikasiSimulasi: NotifikasiSimulasiItem[];
}

export interface AdminPendampinganItem {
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

export function getAdminPpidSummary(): AdminPpidSummary {
  const db = getDb();
  const rows = db
    .prepare("SELECT status, COUNT(*) AS jumlah FROM ppid_permohonan GROUP BY status")
    .all() as { status: PpidStatus; jumlah: number }[];

  const summary: AdminPpidSummary = {
    diterima: 0,
    diverifikasi: 0,
    diproses: 0,
    dikirim: 0,
    total: 0,
  };

  for (const row of rows) {
    if (row.status in summary) {
      summary[row.status] = row.jumlah;
      summary.total += row.jumlah;
    }
  }
  return summary;
}

export function listAdminPpid(filter?: {
  q?: string;
  status?: string;
}): AdminPpidDetail[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: string[] = [];

  const q = filter?.q?.trim().toUpperCase() || "";
  if (q) {
    conditions.push("UPPER(nomor_tiket) LIKE ?");
    params.push(`%${q}%`);
  }

  const status = filter?.status?.trim() || "";
  if (PPID_STATUS_ORDER.includes(status as PpidStatus)) {
    conditions.push("status = ?");
    params.push(status);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = db
    .prepare(
      `SELECT id, nomor_tiket, nama_pemohon, kategori_pemohon, pekerjaan,
              email_pemohon, telepon_pemohon, alamat_lengkap,
              rincian_informasi, tujuan_penggunaan, cara_memperoleh,
              bentuk_salinan, cara_pengiriman, status, catatan_admin,
              created_at, updated_at
       FROM ppid_permohonan
       ${whereClause}
       ORDER BY id DESC`
    )
    .all(...params) as {
    id: number;
    nomor_tiket: string;
    nama_pemohon: string;
    kategori_pemohon: string;
    pekerjaan: string;
    email_pemohon: string;
    telepon_pemohon: string;
    alamat_lengkap: string;
    rincian_informasi: string;
    tujuan_penggunaan: string;
    cara_memperoleh: string;
    bentuk_salinan: string;
    cara_pengiriman: string;
    status: PpidStatus;
    catatan_admin: string;
    created_at: string;
    updated_at: string;
  }[];

  const riwayatStmt = db.prepare(
    `SELECT status, catatan, created_at
     FROM ppid_riwayat
     WHERE permohonan_id = ?
     ORDER BY id ASC`
  );

  const notifStmt = db.prepare(
    `SELECT id, kanal, tujuan_samar, subjek, isi, waktu
     FROM notifikasi_simulasi
     WHERE permohonan_id = ?
     ORDER BY id DESC`
  );

  return rows.map((row) => {
    const riwayatRows = riwayatStmt.all(row.id) as {
      status: PpidStatus;
      catatan: string;
      created_at: string;
    }[];

    const notifRows = notifStmt.all(row.id) as {
      id: number;
      kanal: string;
      tujuan_samar: string;
      subjek: string;
      isi: string;
      waktu: string;
    }[];

    return {
      id: row.id,
      nomorTiket: row.nomor_tiket,
      namaPemohon: row.nama_pemohon,
      kategoriPemohon: row.kategori_pemohon,
      pekerjaan: row.pekerjaan,
      emailPemohon: row.email_pemohon,
      teleponPemohon: row.telepon_pemohon,
      alamatLengkap: row.alamat_lengkap,
      rincianInformasi: row.rincian_informasi,
      tujuanPenggunaan: row.tujuan_penggunaan,
      caraMemperoleh: row.cara_memperoleh,
      bentukSalinan: row.bentuk_salinan,
      caraPengiriman: row.cara_pengiriman,
      status: row.status,
      catatanAdmin: row.catatan_admin,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      riwayat: riwayatRows.map((r) => ({
        status: r.status,
        catatan: r.catatan,
        createdAt: r.created_at,
      })),
      notifikasiSimulasi: notifRows.map((n) => ({
        id: n.id,
        kanal: n.kanal,
        tujuanSamar: n.tujuan_samar,
        subjek: n.subjek,
        isi: n.isi,
        waktu: n.waktu,
      })),
    };
  });
}

export function getAdminPpidByTiket(rawTiket: string): AdminPpidDetail | null {
  const nomorTiket = normalizeNomorTiket(rawTiket);
  const items = listAdminPpid({ q: nomorTiket });
  return items.find((item) => item.nomorTiket === nomorTiket) ?? null;
}

export type UpdateStatusResult =
  | { ok: true; data: AdminPpidDetail }
  | { ok: false; statusCode: number; error: string };

export function updateAdminPpidStatus(
  rawTiket: string,
  nextStatus: string,
  catatanRaw: string | undefined,
  konfirmasiMundur: boolean
): UpdateStatusResult {
  if (!PPID_STATUS_ORDER.includes(nextStatus as PpidStatus)) {
    return {
      ok: false,
      statusCode: 400,
      error: "Status tujuan tidak valid. Pilih: diterima, diverifikasi, diproses, atau dikirim.",
    };
  }

  const existing = getAdminPpidByTiket(rawTiket);
  if (!existing) {
    return {
      ok: false,
      statusCode: 404,
      error: "Permohonan dengan nomor tiket tersebut tidak ditemukan.",
    };
  }

  const currentIdx = PPID_STATUS_ORDER.indexOf(existing.status);
  const nextIdx = PPID_STATUS_ORDER.indexOf(nextStatus as PpidStatus);
  const diff = nextIdx - currentIdx;

  if (diff === 0) {
    return {
      ok: false,
      statusCode: 400,
      error: `Permohonan sudah berada pada tahap "${PPID_STATUS_LABEL[existing.status]}".`,
    };
  }

  if (Math.abs(diff) > 1) {
    return {
      ok: false,
      statusCode: 400,
      error:
        "Lompat tahap tidak diizinkan. Status hanya dapat maju satu tahap ke depan atau mundur satu tahap ke belakang.",
    };
  }

  if (diff === -1 && !konfirmasiMundur) {
    return {
      ok: false,
      statusCode: 400,
      error:
        "Konfirmasi diperlukan untuk memundurkan status ke tahap sebelumnya.",
    };
  }

  const typedNext = nextStatus as PpidStatus;
  const cleanCatatan = (catatanRaw ?? "").trim().slice(0, 500);
  const finalCatatan =
    cleanCatatan ||
    (diff === 1
      ? `Status diperbarui ke tahap ${PPID_STATUS_LABEL[typedNext]} oleh admin.`
      : `Status dikembalikan ke tahap ${PPID_STATUS_LABEL[typedNext]} oleh admin.`);

  const db = getDb();
  const now = new Date().toISOString();

  db.exec("BEGIN IMMEDIATE;");
  try {
    db.prepare(
      `UPDATE ppid_permohonan
       SET status = ?, catatan_admin = ?, updated_at = ?
       WHERE id = ?`
    ).run(typedNext, finalCatatan, now, existing.id);

    db.prepare(
      `INSERT INTO ppid_riwayat (permohonan_id, status, catatan, created_at)
       VALUES (?, ?, ?, ?)`
    ).run(existing.id, typedNext, finalCatatan, now);

    const notif = buildNotifikasiSimulasi({
      nomorTiket: existing.nomorTiket,
      statusBaru: typedNext,
      catatanAdmin: cleanCatatan || undefined,
      caraPengiriman: existing.caraPengiriman,
      emailPemohon: existing.emailPemohon,
    });

    db.prepare(
      `INSERT INTO notifikasi_simulasi (permohonan_id, kanal, tujuan_samar, subjek, isi, waktu)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(existing.id, notif.kanal, notif.tujuanSamar, notif.subjek, notif.isi, now);

    db.exec("COMMIT;");
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  }

  const updated = getAdminPpidByTiket(existing.nomorTiket);
  if (!updated) {
    return { ok: false, statusCode: 500, error: "Gagal memuat ulang data tiket." };
  }
  return { ok: true, data: updated };
}

export function listAdminPendampingan(): AdminPendampinganItem[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, kecamatan, kelompok_sasaran, sasaran, didampingi, periode, updated_at
       FROM pendampingan_kecamatan
       ORDER BY kelompok_sasaran ASC, kecamatan ASC`
    )
    .all() as {
    id: number;
    kecamatan: string;
    kelompok_sasaran: KelompokSasaran;
    sasaran: number;
    didampingi: number;
    periode: string;
    updated_at: string;
  }[];

  return rows.map((row) => {
    const capaian = hitungCapaian(row.didampingi, row.sasaran);
    return {
      id: row.id,
      kecamatan: row.kecamatan,
      kelompokSasaran: row.kelompok_sasaran,
      sasaran: row.sasaran,
      didampingi: row.didampingi,
      capaian,
      diBawahTarget: capaian < 70,
      periode: row.periode,
      updatedAt: row.updated_at,
    };
  });
}

export type UpdatePendampinganResult =
  | { ok: true; data: AdminPendampinganItem }
  | { ok: false; statusCode: number; error: string };

export function updateAdminPendampingan(
  id: number,
  sasaran: number,
  didampingi: number
): UpdatePendampinganResult {
  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, statusCode: 400, error: "ID data pendampingan tidak valid." };
  }
  if (!Number.isInteger(sasaran) || sasaran < 0) {
    return {
      ok: false,
      statusCode: 400,
      error: "Jumlah sasaran harus berupa bilangan bulat dan tidak boleh negatif.",
    };
  }
  if (!Number.isInteger(didampingi) || didampingi < 0) {
    return {
      ok: false,
      statusCode: 400,
      error: "Jumlah didampingi harus berupa bilangan bulat dan tidak boleh negatif.",
    };
  }
  if (didampingi > sasaran) {
    return {
      ok: false,
      statusCode: 400,
      error: `Jumlah didampingi (${didampingi}) tidak boleh melebihi jumlah sasaran (${sasaran}).`,
    };
  }

  const db = getDb();
  const now = new Date().toISOString();
  const result = db
    .prepare(
      `UPDATE pendampingan_kecamatan
       SET sasaran = ?, didampingi = ?, updated_at = ?
       WHERE id = ?`
    )
    .run(sasaran, didampingi, now, id);

  if (result.changes === 0) {
    return { ok: false, statusCode: 404, error: "Data pendampingan tidak ditemukan." };
  }

  const row = db
    .prepare(
      `SELECT id, kecamatan, kelompok_sasaran, sasaran, didampingi, periode, updated_at
       FROM pendampingan_kecamatan
       WHERE id = ?`
    )
    .get(id) as {
    id: number;
    kecamatan: string;
    kelompok_sasaran: KelompokSasaran;
    sasaran: number;
    didampingi: number;
    periode: string;
    updated_at: string;
  };

  const capaian = hitungCapaian(row.didampingi, row.sasaran);
  return {
    ok: true,
    data: {
      id: row.id,
      kecamatan: row.kecamatan,
      kelompokSasaran: row.kelompok_sasaran,
      sasaran: row.sasaran,
      didampingi: row.didampingi,
      capaian,
      diBawahTarget: capaian < 70,
      periode: row.periode,
      updatedAt: row.updated_at,
    },
  };
}
