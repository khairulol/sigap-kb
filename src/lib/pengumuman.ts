import { getDb } from "./db";
import {
  buatSlugUnik,
  getTodayIsoDate,
  validatePengumumanPayload,
  type KategoriPengumuman,
  type StatusPengumuman,
} from "./pengumuman-validation";

export interface PengumumanItem {
  id: number;
  slug: string;
  judul: string;
  ringkasan: string;
  isi: string;
  kategori: KategoriPengumuman;
  status: StatusPengumuman;
  disematkan: boolean;
  tanggalTerbit: string;
  tanggalBerakhir: string | null;
  tanggalKegiatan: string | null;
  lokasiKegiatan: string | null;
  dibuatPada: string;
  diubahPada: string;
}

interface PengumumanDbRow {
  id: number;
  slug: string;
  judul: string;
  ringkasan: string;
  isi: string;
  kategori: KategoriPengumuman;
  status: StatusPengumuman;
  disematkan: number;
  tanggal_terbit: string;
  tanggal_berakhir: string | null;
  tanggal_kegiatan: string | null;
  lokasi_kegiatan: string | null;
  dibuat_pada: string;
  diubah_pada: string;
}

function mapRow(row: PengumumanDbRow): PengumumanItem {
  return {
    id: row.id,
    slug: row.slug,
    judul: row.judul,
    ringkasan: row.ringkasan,
    isi: row.isi,
    kategori: row.kategori,
    status: row.status,
    disematkan: row.disematkan === 1,
    tanggalTerbit: row.tanggal_terbit,
    tanggalBerakhir: row.tanggal_berakhir,
    tanggalKegiatan: row.tanggal_kegiatan,
    lokasiKegiatan: row.lokasi_kegiatan,
    dibuatPada: row.dibuat_pada,
    diubahPada: row.diubah_pada,
  };
}

export interface PublikPengumumanListResult {
  items: PengumumanItem[];
  agendaMendatang: PengumumanItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Daftar pengumuman publik (hanya status='terbit' dan belum berakhir).
 * - Item disematkan selalu di atas.
 * - Jika filter kategori = 'agenda', agenda mendatang diurutkan dari tanggal_kegiatan terdekat.
 * - Juga mengembalikan daftar agenda mendatang (tanggal_kegiatan >= hariIni) urut terdekat.
 */
export function getPublikPengumumanList(options?: {
  kategori?: KategoriPengumuman | "semua";
  q?: string;
  page?: number;
  pageSize?: number;
  today?: string;
}): PublikPengumumanListResult {
  const db = getDb();
  const today = options?.today || getTodayIsoDate();
  const kategori = options?.kategori ?? "semua";
  const q = (options?.q ?? "").trim().toLowerCase();
  const pageSize = Math.max(1, Math.min(24, options?.pageSize ?? 6));
  const requestedPage = Math.max(1, Number.isFinite(options?.page) ? Number(options?.page) : 1);

  const whereParts = [
    "status = 'terbit'",
    "(tanggal_berakhir IS NULL OR tanggal_berakhir >= ?)",
  ];
  const params: (string | number)[] = [today];

  if (kategori !== "semua") {
    whereParts.push("kategori = ?");
    params.push(kategori);
  }

  if (q) {
    whereParts.push(
      "(LOWER(judul) LIKE ? OR LOWER(ringkasan) LIKE ? OR LOWER(isi) LIKE ? OR LOWER(COALESCE(lokasi_kegiatan, '')) LIKE ?)"
    );
    const pattern = `%${q}%`;
    params.push(pattern, pattern, pattern, pattern);
  }

  const whereSql = whereParts.join(" AND ");

  const countRow = db
    .prepare(`SELECT COUNT(*) AS total FROM pengumuman WHERE ${whereSql}`)
    .get(...params) as { total: number };
  const total = countRow?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const offset = (page - 1) * pageSize;

  // Saat melihat kategori agenda, agenda mendatang ditampilkan dari tanggal kegiatan terdekat.
  const orderSql =
    kategori === "agenda"
      ? `ORDER BY disematkan DESC,
                  CASE WHEN tanggal_kegiatan IS NOT NULL AND tanggal_kegiatan >= ? THEN 0 ELSE 1 END ASC,
                  CASE WHEN tanggal_kegiatan IS NOT NULL AND tanggal_kegiatan >= ? THEN tanggal_kegiatan END ASC,
                  tanggal_terbit DESC,
                  id DESC`
      : `ORDER BY disematkan DESC, tanggal_terbit DESC, id DESC`;

  const queryParams =
    kategori === "agenda"
      ? [...params, today, today, pageSize, offset]
      : [...params, pageSize, offset];

  const rows = db
    .prepare(
      `SELECT * FROM pengumuman
       WHERE ${whereSql}
       ${orderSql}
       LIMIT ? OFFSET ?`
    )
    .all(...queryParams) as unknown as PengumumanDbRow[];

  const agendaRows = db
    .prepare(
      `SELECT * FROM pengumuman
       WHERE status = 'terbit'
         AND kategori = 'agenda'
         AND (tanggal_berakhir IS NULL OR tanggal_berakhir >= ?)
         AND tanggal_kegiatan IS NOT NULL
         AND tanggal_kegiatan >= ?
       ORDER BY tanggal_kegiatan ASC, disematkan DESC, id DESC
       LIMIT 5`
    )
    .all(today, today) as unknown as PengumumanDbRow[];

  return {
    items: rows.map(mapRow),
    agendaMendatang: agendaRows.map(mapRow),
    total,
    page,
    pageSize,
    totalPages,
  };
}

/**
 * 3 item pengumuman/agenda terbaru untuk Beranda (status='terbit', belum berakhir, disematkan di atas).
 */
export function getPengumumanBeranda(limit = 3, today?: string): PengumumanItem[] {
  const db = getDb();
  const refDate = today || getTodayIsoDate();
  const rows = db
    .prepare(
      `SELECT * FROM pengumuman
       WHERE status = 'terbit'
         AND (tanggal_berakhir IS NULL OR tanggal_berakhir >= ?)
       ORDER BY disematkan DESC, tanggal_terbit DESC, id DESC
       LIMIT ?`
    )
    .all(refDate, limit) as unknown as PengumumanDbRow[];

  return rows.map(mapRow);
}

/**
 * Detail satu pengumuman publik berdasarkan slug (hanya yang terbit & belum berakhir).
 */
export function getPublikPengumumanBySlug(
  slug: string,
  today?: string
): PengumumanItem | null {
  const db = getDb();
  const refDate = today || getTodayIsoDate();
  const row = db
    .prepare(
      `SELECT * FROM pengumuman
       WHERE slug = ?
         AND status = 'terbit'
         AND (tanggal_berakhir IS NULL OR tanggal_berakhir >= ?)
       LIMIT 1`
    )
    .get(slug.trim(), refDate) as unknown as PengumumanDbRow | undefined;

  return row ? mapRow(row) : null;
}

/**
 * Pencarian pengumuman publik terbit (belum berakhir) untuk Pencarian Global (/cari).
 */
export function searchPublikPengumuman(rawQuery: string, today?: string): PengumumanItem[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const db = getDb();
  const refDate = today || getTodayIsoDate();
  const pattern = `%${q}%`;

  const rows = db
    .prepare(
      `SELECT * FROM pengumuman
       WHERE status = 'terbit'
         AND (tanggal_berakhir IS NULL OR tanggal_berakhir >= ?)
         AND (
           LOWER(judul) LIKE ?
           OR LOWER(ringkasan) LIKE ?
           OR LOWER(isi) LIKE ?
           OR LOWER(COALESCE(lokasi_kegiatan, '')) LIKE ?
           OR LOWER(kategori) LIKE ?
         )
       ORDER BY disematkan DESC, tanggal_terbit DESC, id DESC
       LIMIT 20`
    )
    .all(refDate, pattern, pattern, pattern, pattern, pattern) as unknown as PengumumanDbRow[];

  return rows.map(mapRow);
}

/**
 * Daftar semua pengumuman untuk panel admin (termasuk draf & arsip).
 */
export function getAdminPengumumanList(options?: {
  status?: StatusPengumuman | "semua";
  kategori?: KategoriPengumuman | "semua";
  q?: string;
}): PengumumanItem[] {
  const db = getDb();
  const whereParts: string[] = [];
  const params: string[] = [];

  if (options?.status && options.status !== "semua") {
    whereParts.push("status = ?");
    params.push(options.status);
  }
  if (options?.kategori && options.kategori !== "semua") {
    whereParts.push("kategori = ?");
    params.push(options.kategori);
  }
  const q = (options?.q ?? "").trim().toLowerCase();
  if (q) {
    whereParts.push("(LOWER(judul) LIKE ? OR LOWER(ringkasan) LIKE ? OR LOWER(slug) LIKE ?)");
    const pattern = `%${q}%`;
    params.push(pattern, pattern, pattern);
  }

  const whereSql = whereParts.length > 0 ? `WHERE ${whereParts.join(" AND ")}` : "";
  const rows = db
    .prepare(
      `SELECT * FROM pengumuman
       ${whereSql}
       ORDER BY disematkan DESC, diubah_pada DESC, id DESC`
    )
    .all(...params) as unknown as PengumumanDbRow[];

  return rows.map(mapRow);
}

export function getAdminPengumumanById(id: number): PengumumanItem | null {
  if (!Number.isInteger(id) || id <= 0) return null;
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM pengumuman WHERE id = ? LIMIT 1")
    .get(id) as unknown as PengumumanDbRow | undefined;
  return row ? mapRow(row) : null;
}

export type AdminPengumumanMutationResult =
  | { ok: true; data: PengumumanItem }
  | { ok: false; status: number; error: string; errors?: Record<string, string> };

/**
 * Tambah pengumuman baru dalam satu transaksi SQLite dengan slug otomatis & unik.
 */
export function createAdminPengumuman(rawPayload: unknown): AdminPengumumanMutationResult {
  const parsed = validatePengumumanPayload(rawPayload);
  if (!parsed.ok) {
    return {
      ok: false,
      status: 400,
      error: "Periksa kembali isian formulir pengumuman.",
      errors: parsed.errors,
    };
  }

  const db = getDb();
  const now = new Date().toISOString();
  const d = parsed.data;

  try {
    db.exec("BEGIN IMMEDIATE");
    const slugRows = db.prepare("SELECT slug FROM pengumuman").all() as { slug: string }[];
    const slug = buatSlugUnik(
      d.judul,
      slugRows.map((r) => r.slug)
    );

    const res = db
      .prepare(
        `INSERT INTO pengumuman (
          slug, judul, ringkasan, isi, kategori, status, disematkan,
          tanggal_terbit, tanggal_berakhir, tanggal_kegiatan, lokasi_kegiatan,
          dibuat_pada, diubah_pada
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        slug,
        d.judul,
        d.ringkasan,
        d.isi,
        d.kategori,
        d.status,
        d.disematkan ? 1 : 0,
        d.tanggalTerbit,
        d.tanggalBerakhir,
        d.tanggalKegiatan,
        d.lokasiKegiatan,
        now,
        now
      );

    const createdId = Number(res.lastInsertRowid);
    const created = db
      .prepare("SELECT * FROM pengumuman WHERE id = ?")
      .get(createdId) as unknown as PengumumanDbRow;

    db.exec("COMMIT");
    return { ok: true, data: mapRow(created) };
  } catch {
    try {
      db.exec("ROLLBACK");
    } catch {
      // Abaikan jika transaksi sudah tertutup
    }
    return {
      ok: false,
      status: 500,
      error: "Gagal menyimpan pengumuman. Silakan coba beberapa saat lagi.",
    };
  }
}

/**
 * Ubah isi pengumuman (atau ubah status saja bila hanya status yang dikirim) dalam satu transaksi.
 */
export function updateAdminPengumuman(
  id: number,
  rawPayload: unknown
): AdminPengumumanMutationResult {
  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, status: 400, error: "ID pengumuman tidak valid." };
  }

  if (!rawPayload || typeof rawPayload !== "object") {
    return { ok: false, status: 400, error: "Data pembaruan tidak valid." };
  }

  const db = getDb();
  const body = rawPayload as Record<string, unknown>;
  const keys = Object.keys(body);
  const now = new Date().toISOString();

  // Mode cepat: hanya mengubah status (draf, terbit, arsip)
  if (keys.length === 1 && keys[0] === "status") {
    const statusRaw = typeof body.status === "string" ? body.status.trim() : "";
    if (statusRaw !== "draf" && statusRaw !== "terbit" && statusRaw !== "arsip") {
      return {
        ok: false,
        status: 400,
        error: "Status harus berupa draf, terbit, atau arsip.",
      };
    }

    try {
      db.exec("BEGIN IMMEDIATE");
      const existing = db
        .prepare("SELECT * FROM pengumuman WHERE id = ?")
        .get(id) as unknown as PengumumanDbRow | undefined;
      if (!existing) {
        db.exec("ROLLBACK");
        return { ok: false, status: 404, error: "Pengumuman tidak ditemukan." };
      }

      db.prepare("UPDATE pengumuman SET status = ?, diubah_pada = ? WHERE id = ?").run(
        statusRaw,
        now,
        id
      );

      const updated = db
        .prepare("SELECT * FROM pengumuman WHERE id = ?")
        .get(id) as unknown as PengumumanDbRow;
      db.exec("COMMIT");
      return { ok: true, data: mapRow(updated) };
    } catch {
      try {
        db.exec("ROLLBACK");
      } catch {
        // Abaikan
      }
      return {
        ok: false,
        status: 500,
        error: "Gagal memperbarui status pengumuman.",
      };
    }
  }

  // Mode lengkap: validasi seluruh bidang formulir
  const parsed = validatePengumumanPayload(rawPayload);
  if (!parsed.ok) {
    return {
      ok: false,
      status: 400,
      error: "Periksa kembali isian formulir pengumuman.",
      errors: parsed.errors,
    };
  }

  const d = parsed.data;

  try {
    db.exec("BEGIN IMMEDIATE");
    const existing = db
      .prepare("SELECT * FROM pengumuman WHERE id = ?")
      .get(id) as unknown as PengumumanDbRow | undefined;
    if (!existing) {
      db.exec("ROLLBACK");
      return { ok: false, status: 404, error: "Pengumuman tidak ditemukan." };
    }

    // Pertahankan slug lama bila judul tidak berubah; buat slug unik baru bila judul berubah.
    let nextSlug = existing.slug;
    if (existing.judul !== d.judul) {
      const otherSlugs = db
        .prepare("SELECT slug FROM pengumuman WHERE id != ?")
        .all(id) as { slug: string }[];
      nextSlug = buatSlugUnik(
        d.judul,
        otherSlugs.map((r) => r.slug)
      );
    }

    db.prepare(
      `UPDATE pengumuman
       SET slug = ?, judul = ?, ringkasan = ?, isi = ?, kategori = ?, status = ?,
           disematkan = ?, tanggal_terbit = ?, tanggal_berakhir = ?,
           tanggal_kegiatan = ?, lokasi_kegiatan = ?, diubah_pada = ?
       WHERE id = ?`
    ).run(
      nextSlug,
      d.judul,
      d.ringkasan,
      d.isi,
      d.kategori,
      d.status,
      d.disematkan ? 1 : 0,
      d.tanggalTerbit,
      d.tanggalBerakhir,
      d.tanggalKegiatan,
      d.lokasiKegiatan,
      now,
      id
    );

    const updated = db
      .prepare("SELECT * FROM pengumuman WHERE id = ?")
      .get(id) as unknown as PengumumanDbRow;

    db.exec("COMMIT");
    return { ok: true, data: mapRow(updated) };
  } catch {
    try {
      db.exec("ROLLBACK");
    } catch {
      // Abaikan
    }
    return {
      ok: false,
      status: 500,
      error: "Gagal menyimpan perubahan pengumuman.",
    };
  }
}

/**
 * Hapus pengumuman secara permanen berdasarkan ID (hanya dipicu manual oleh admin).
 */
export function deleteAdminPengumuman(id: number): AdminPengumumanMutationResult {
  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, status: 400, error: "ID pengumuman tidak valid." };
  }

  const db = getDb();

  try {
    db.exec("BEGIN IMMEDIATE");
    const existing = db
      .prepare("SELECT * FROM pengumuman WHERE id = ?")
      .get(id) as unknown as PengumumanDbRow | undefined;

    if (!existing) {
      db.exec("ROLLBACK");
      return { ok: false, status: 404, error: "Pengumuman tidak ditemukan." };
    }

    db.prepare("DELETE FROM pengumuman WHERE id = ?").run(id);
    db.exec("COMMIT");

    return { ok: true, data: mapRow(existing) };
  } catch {
    try {
      db.exec("ROLLBACK");
    } catch {
      // Abaikan jika transaksi sudah tertutup
    }
    return {
      ok: false,
      status: 500,
      error: "Gagal menghapus pengumuman. Silakan coba beberapa saat lagi.",
    };
  }
}
