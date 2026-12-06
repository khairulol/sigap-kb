import { getDb } from "./db";
import {
  deriveLayananLabels,
  deriveLayananStatus,
  type LayananFaskesId,
  type LayananFaskesStatus,
} from "./faskes-utils";

export interface PerlengkapanFaskesItem {
  id: number;
  alat: string;
  jumlah: number;
  satuan: string;
}

export interface FaskesItem {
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
  updatedAt: string;
  perlengkapan: PerlengkapanFaskesItem[];
  layananStatus: LayananFaskesStatus;
  layananLabels: LayananFaskesId[];
}

export interface DataHalamanFaskes {
  items: FaskesItem[];
  kecamatanList: string[];
  jenisList: string[];
  kepemilikanList: string[];
  terakhirDiperbarui: string;
}

export function getAllFaskesData(): DataHalamanFaskes {
  const db = getDb();

  const faskesRows = db
    .prepare(
      `SELECT f.id, f.nama, f.alamat, f.kelurahan, f.kecamatan_id,
              k.nama AS kecamatan, f.jenis, f.kepemilikan, f.lat, f.lng, f.updated_at
       FROM faskes f
       INNER JOIN kecamatan k ON k.id = f.kecamatan_id
       WHERE f.aktif = 1
       ORDER BY k.nama ASC, f.nama ASC`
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
    updated_at: string;
  }[];

  const alatRows = db
    .prepare(
      `SELECT id, faskes_id, alat, jumlah, satuan
       FROM perlengkapan_faskes
       ORDER BY id ASC`
    )
    .all() as {
    id: number;
    faskes_id: number;
    alat: string;
    jumlah: number;
    satuan: string;
  }[];

  const alatMap = new Map<number, PerlengkapanFaskesItem[]>();
  for (const row of alatRows) {
    let list = alatMap.get(row.faskes_id);
    if (!list) {
      list = [];
      alatMap.set(row.faskes_id, list);
    }
    list.push({
      id: row.id,
      alat: row.alat,
      jumlah: row.jumlah,
      satuan: row.satuan,
    });
  }

  const kecSet = new Set<string>();
  const jenisSet = new Set<string>();
  const milikSet = new Set<string>();
  let latestUpdated = "";

  const items: FaskesItem[] = faskesRows.map((row) => {
    kecSet.add(row.kecamatan);
    jenisSet.add(row.jenis);
    milikSet.add(row.kepemilikan);
    if (!latestUpdated || row.updated_at > latestUpdated) {
      latestUpdated = row.updated_at;
    }

    const perlengkapan = alatMap.get(row.id) ?? [];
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
      updatedAt: row.updated_at,
      perlengkapan,
      layananStatus: deriveLayananStatus(perlengkapan),
      layananLabels: deriveLayananLabels(perlengkapan),
    };
  });

  return {
    items,
    kecamatanList: [...kecSet].sort((a, b) => a.localeCompare(b, "id")),
    jenisList: [...jenisSet].sort((a, b) => a.localeCompare(b, "id")),
    kepemilikanList: [...milikSet].sort((a, b) => a.localeCompare(b, "id")),
    terakhirDiperbarui: latestUpdated,
  };
}

export function getFaskesCountByKecamatan(): Record<string, number> {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT k.nama AS kecamatan, COUNT(f.id) AS jumlah
       FROM kecamatan k
       LEFT JOIN faskes f ON f.kecamatan_id = k.id AND f.aktif = 1
       GROUP BY k.id, k.nama`
    )
    .all() as { kecamatan: string; jumlah: number }[];

  const map: Record<string, number> = {};
  for (const row of rows) {
    map[row.kecamatan] = row.jumlah;
  }
  return map;
}
