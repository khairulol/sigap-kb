import { getDb } from "./db";
import {
  deriveLayananLabels,
  deriveLayananStatus,
  LAYANAN_FASKES_LIST,
  type LayananFaskesId,
  type LayananFaskesStatus,
} from "./faskes-utils";
import {
  buildFaskesChangeSummary,
  normalizeFaskesNameKey,
  PERLENGKAPAN_BAKU,
  type ValidatedFaskesPayload,
} from "./faskes-validation";

export type RiwayatFaskesAksi = "tambah" | "ubah" | "nonaktifkan" | "aktifkan";

export interface RiwayatFaskesItem {
  id: number;
  aksi: RiwayatFaskesAksi;
  ringkasan: string;
  waktu: string;
}

export interface AdminFaskesListItem {
  id: number;
  nama: string;
  alamat: string;
  kelurahan: string;
  kecamatanId: number;
  kecamatan: string;
  jenis: string;
  kepemilikan: string;
  lat: number;
  lng: number;
  aktif: boolean;
  updatedAt: string;
  layananStatus: LayananFaskesStatus;
  layananLabels: LayananFaskesId[];
}

export interface AdminFaskesDetail extends AdminFaskesListItem {
  perlengkapan: { id: number; alat: string; jumlah: number; satuan: string }[];
  riwayat: RiwayatFaskesItem[];
}

export type AdminFaskesMutationResult =
  | { ok: true; data: AdminFaskesDetail }
  | { ok: false; statusCode: number; error: string; errors?: Record<string, string> };

export function listAdminFaskes(filter?: {
  q?: string;
  kecamatan?: string;
  jenis?: string;
  status?: string;
}): AdminFaskesListItem[] {
  const db = getDb();

  const rows = db
    .prepare(
      `SELECT f.id, f.nama, f.alamat, f.kelurahan, f.kecamatan_id,
              k.nama AS kecamatan, f.jenis, f.kepemilikan, f.lat, f.lng, f.aktif, f.updated_at
       FROM faskes f
       INNER JOIN kecamatan k ON k.id = f.kecamatan_id
       ORDER BY f.aktif DESC, k.nama ASC, f.nama ASC`
    )
    .all() as {
    id: number;
    nama: string;
    alamat: string;
    kelurahan: string;
    kecamatan_id: number;
    kecamatan: string;
    jenis: string;
    kepemilikan: string;
    lat: number;
    lng: number;
    aktif: number;
    updated_at: string;
  }[];

  const alatRows = db
    .prepare("SELECT faskes_id, alat, jumlah FROM perlengkapan_faskes")
    .all() as { faskes_id: number; alat: string; jumlah: number }[];

  const alatMap = new Map<number, { alat: string; jumlah: number }[]>();
  for (const r of alatRows) {
    let list = alatMap.get(r.faskes_id);
    if (!list) {
      list = [];
      alatMap.set(r.faskes_id, list);
    }
    list.push({ alat: r.alat, jumlah: r.jumlah });
  }

  const q = (filter?.q || "").trim().toLowerCase();
  const kec = (filter?.kecamatan || "").trim();
  const jenis = (filter?.jenis || "").trim();
  const status = (filter?.status || "").trim();

  const items: AdminFaskesListItem[] = [];
  for (const row of rows) {
    const isAktif = row.aktif === 1;
    if (kec && row.kecamatan !== kec) continue;
    if (jenis && row.jenis !== jenis) continue;
    if (status === "aktif" && !isAktif) continue;
    if (status === "nonaktif" && isAktif) continue;
    if (
      q &&
      !row.nama.toLowerCase().includes(q) &&
      !row.kelurahan.toLowerCase().includes(q)
    ) {
      continue;
    }

    const perl = alatMap.get(row.id) ?? [];
    items.push({
      id: row.id,
      nama: row.nama,
      alamat: row.alamat,
      kelurahan: row.kelurahan,
      kecamatanId: row.kecamatan_id,
      kecamatan: row.kecamatan,
      jenis: row.jenis,
      kepemilikan: row.kepemilikan,
      lat: row.lat,
      lng: row.lng,
      aktif: isAktif,
      updatedAt: row.updated_at,
      layananStatus: deriveLayananStatus(perl),
      layananLabels: deriveLayananLabels(perl),
    });
  }

  return items;
}

export function getAdminFaskesById(id: number): AdminFaskesDetail | null {
  if (!Number.isInteger(id) || id <= 0) return null;
  const db = getDb();

  const row = db
    .prepare(
      `SELECT f.id, f.nama, f.alamat, f.kelurahan, f.kecamatan_id,
              k.nama AS kecamatan, f.jenis, f.kepemilikan, f.lat, f.lng, f.aktif, f.updated_at
       FROM faskes f
       INNER JOIN kecamatan k ON k.id = f.kecamatan_id
       WHERE f.id = ?`
    )
    .get(id) as
    | {
        id: number;
        nama: string;
        alamat: string;
        kelurahan: string;
        kecamatan_id: number;
        kecamatan: string;
        jenis: string;
        kepemilikan: string;
        lat: number;
        lng: number;
        aktif: number;
        updated_at: string;
      }
    | undefined;

  if (!row) return null;

  const alatRows = db
    .prepare("SELECT id, alat, jumlah, satuan FROM perlengkapan_faskes WHERE faskes_id = ?")
    .all(id) as { id: number; alat: string; jumlah: number; satuan: string }[];

  const alatByName = new Map(alatRows.map((a) => [a.alat, a]));
  const orderedPerlengkapan = PERLENGKAPAN_BAKU.map((baku, idx) => {
    const found = alatByName.get(baku.alat);
    return {
      id: found?.id ?? -(idx + 1),
      alat: baku.alat,
      jumlah: found?.jumlah ?? 0,
      satuan: baku.satuan,
    };
  });

  const riwayatRows = db
    .prepare(
      `SELECT id, aksi, ringkasan, waktu
       FROM riwayat_faskes
       WHERE faskes_id = ?
       ORDER BY id DESC`
    )
    .all(id) as {
    id: number;
    aksi: RiwayatFaskesAksi;
    ringkasan: string;
    waktu: string;
  }[];

  return {
    id: row.id,
    nama: row.nama,
    alamat: row.alamat,
    kelurahan: row.kelurahan,
    kecamatanId: row.kecamatan_id,
    kecamatan: row.kecamatan,
    jenis: row.jenis,
    kepemilikan: row.kepemilikan,
    lat: row.lat,
    lng: row.lng,
    aktif: row.aktif === 1,
    updatedAt: row.updated_at,
    layananStatus: deriveLayananStatus(orderedPerlengkapan),
    layananLabels: deriveLayananLabels(orderedPerlengkapan),
    perlengkapan: orderedPerlengkapan,
    riwayat: riwayatRows,
  };
}

function hasDuplicateNameInKecamatan(
  kecamatanId: number,
  nama: string,
  ignoreId?: number
): boolean {
  const db = getDb();
  const targetKey = normalizeFaskesNameKey(nama);
  const rows = db
    .prepare("SELECT id, nama FROM faskes WHERE kecamatan_id = ?")
    .all(kecamatanId) as { id: number; nama: string }[];

  return rows.some((row) => {
    if (ignoreId !== undefined && row.id === ignoreId) return false;
    return normalizeFaskesNameKey(row.nama) === targetKey;
  });
}

function getOrInsertKecamatanId(kecamatanNama: string): number {
  const db = getDb();
  db.prepare("INSERT OR IGNORE INTO kecamatan (nama) VALUES (?)").run(kecamatanNama);
  const row = db
    .prepare("SELECT id FROM kecamatan WHERE nama = ?")
    .get(kecamatanNama) as { id: number } | undefined;
  if (!row) {
    throw new Error("Kecamatan tidak ditemukan.");
  }
  return row.id;
}

export function createAdminFaskes(
  payload: ValidatedFaskesPayload
): AdminFaskesMutationResult {
  const db = getDb();
  const now = new Date().toISOString();

  db.exec("BEGIN IMMEDIATE;");
  try {
    const kecamatanId = getOrInsertKecamatanId(payload.kecamatan);

    if (hasDuplicateNameInKecamatan(kecamatanId, payload.nama)) {
      db.exec("ROLLBACK;");
      return {
        ok: false,
        statusCode: 409,
        error: `Faskes dengan nama "${payload.nama}" sudah terdaftar di Kecamatan ${payload.kecamatan}.`,
        errors: {
          nama: `Nama faskes "${payload.nama}" sudah ada di Kecamatan ${payload.kecamatan}. Gunakan nama lain.`,
        },
      };
    }

    const insertRes = db
      .prepare(
        `INSERT INTO faskes
          (nama, alamat, kelurahan, kecamatan_id, jenis, kepemilikan, lat, lng, aktif, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
      )
      .run(
        payload.nama,
        payload.alamat,
        payload.kelurahan,
        kecamatanId,
        payload.jenis,
        payload.kepemilikan,
        payload.lat,
        payload.lng,
        now
      );

    const faskesId = Number(insertRes.lastInsertRowid);
    const insertAlat = db.prepare(
      "INSERT INTO perlengkapan_faskes (faskes_id, alat, jumlah, satuan) VALUES (?, ?, ?, ?)"
    );
    for (const item of payload.perlengkapan) {
      insertAlat.run(faskesId, item.alat, item.jumlah, item.satuan);
    }

    const activeServices = LAYANAN_FASKES_LIST.filter(
      (l) => deriveLayananStatus(payload.perlengkapan)[l.id]
    ).map((l) => l.label);

    const ringkasan = `Faskes baru ditambahkan (${payload.jenis}, Kec. ${payload.kecamatan}; layanan aktif: ${
      activeServices.length > 0 ? activeServices.join(", ") : "belum ada"
    }).`;

    db.prepare(
      "INSERT INTO riwayat_faskes (faskes_id, aksi, ringkasan, waktu) VALUES (?, 'tambah', ?, ?)"
    ).run(faskesId, ringkasan, now);

    db.exec("COMMIT;");

    const created = getAdminFaskesById(faskesId);
    if (!created) {
      return { ok: false, statusCode: 500, error: "Gagal memuat data faskes baru." };
    }
    return { ok: true, data: created };
  } catch {
    db.exec("ROLLBACK;");
    return { ok: false, statusCode: 500, error: "Gagal menyimpan data faskes baru." };
  }
}

export function updateAdminFaskes(
  id: number,
  payload: ValidatedFaskesPayload
): AdminFaskesMutationResult {
  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, statusCode: 400, error: "ID faskes tidak valid." };
  }

  const db = getDb();
  const now = new Date().toISOString();

  db.exec("BEGIN IMMEDIATE;");
  try {
    const existing = getAdminFaskesById(id);
    if (!existing) {
      db.exec("ROLLBACK;");
      return { ok: false, statusCode: 404, error: "Data faskes tidak ditemukan." };
    }

    const kecamatanId = getOrInsertKecamatanId(payload.kecamatan);

    if (hasDuplicateNameInKecamatan(kecamatanId, payload.nama, id)) {
      db.exec("ROLLBACK;");
      return {
        ok: false,
        statusCode: 409,
        error: `Faskes dengan nama "${payload.nama}" sudah terdaftar di Kecamatan ${payload.kecamatan}.`,
        errors: {
          nama: `Nama faskes "${payload.nama}" sudah digunakan faskes lain di Kecamatan ${payload.kecamatan}.`,
        },
      };
    }

    const ringkasan = buildFaskesChangeSummary(existing, payload);

    db.prepare(
      `UPDATE faskes
       SET nama = ?, alamat = ?, kelurahan = ?, kecamatan_id = ?,
           jenis = ?, kepemilikan = ?, lat = ?, lng = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      payload.nama,
      payload.alamat,
      payload.kelurahan,
      kecamatanId,
      payload.jenis,
      payload.kepemilikan,
      payload.lat,
      payload.lng,
      now,
      id
    );

    db.prepare("DELETE FROM perlengkapan_faskes WHERE faskes_id = ?").run(id);
    const insertAlat = db.prepare(
      "INSERT INTO perlengkapan_faskes (faskes_id, alat, jumlah, satuan) VALUES (?, ?, ?, ?)"
    );
    for (const item of payload.perlengkapan) {
      insertAlat.run(id, item.alat, item.jumlah, item.satuan);
    }

    db.prepare(
      "INSERT INTO riwayat_faskes (faskes_id, aksi, ringkasan, waktu) VALUES (?, 'ubah', ?, ?)"
    ).run(id, ringkasan, now);

    db.exec("COMMIT;");

    const updated = getAdminFaskesById(id);
    if (!updated) {
      return { ok: false, statusCode: 500, error: "Gagal memuat ulang data faskes." };
    }
    return { ok: true, data: updated };
  } catch {
    db.exec("ROLLBACK;");
    return { ok: false, statusCode: 500, error: "Gagal memperbarui data faskes." };
  }
}

export function toggleAdminFaskesAktif(
  id: number,
  nextAktif: boolean
): AdminFaskesMutationResult {
  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, statusCode: 400, error: "ID faskes tidak valid." };
  }

  const db = getDb();
  const now = new Date().toISOString();

  db.exec("BEGIN IMMEDIATE;");
  try {
    const existing = db
      .prepare("SELECT id, aktif FROM faskes WHERE id = ?")
      .get(id) as { id: number; aktif: number } | undefined;

    if (!existing) {
      db.exec("ROLLBACK;");
      return { ok: false, statusCode: 404, error: "Data faskes tidak ditemukan." };
    }

    const nextVal = nextAktif ? 1 : 0;
    if (existing.aktif === nextVal) {
      db.exec("ROLLBACK;");
      const same = getAdminFaskesById(id);
      if (!same) return { ok: false, statusCode: 404, error: "Data faskes tidak ditemukan." };
      return { ok: true, data: same };
    }

    db.prepare("UPDATE faskes SET aktif = ?, updated_at = ? WHERE id = ?").run(
      nextVal,
      now,
      id
    );

    const aksi: RiwayatFaskesAksi = nextAktif ? "aktifkan" : "nonaktifkan";
    const ringkasan = nextAktif
      ? "Status faskes diubah dari Nonaktif menjadi Aktif (tampil kembali di peta publik)."
      : "Status faskes diubah dari Aktif menjadi Nonaktif (disembunyikan dari peta publik).";

    db.prepare(
      "INSERT INTO riwayat_faskes (faskes_id, aksi, ringkasan, waktu) VALUES (?, ?, ?, ?)"
    ).run(id, aksi, ringkasan, now);

    db.exec("COMMIT;");

    const updated = getAdminFaskesById(id);
    if (!updated) {
      return { ok: false, statusCode: 500, error: "Gagal memuat ulang data faskes." };
    }
    return { ok: true, data: updated };
  } catch {
    db.exec("ROLLBACK;");
    return { ok: false, statusCode: 500, error: "Gagal memperbarui status faskes." };
  }
}

export function getAdminFaskesSummaryCounts(): {
  total: number;
  aktif: number;
  nonaktif: number;
} {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN aktif = 1 THEN 1 ELSE 0 END) AS aktif,
              SUM(CASE WHEN aktif = 0 THEN 1 ELSE 0 END) AS nonaktif
       FROM faskes`
    )
    .get() as { total: number; aktif: number | null; nonaktif: number | null };

  return {
    total: Number(row.total ?? 0),
    aktif: Number(row.aktif ?? 0),
    nonaktif: Number(row.nonaktif ?? 0),
  };
}
