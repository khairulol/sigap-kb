import { getDb } from "./db";
import { searchFaq, type FaqItem } from "./faq";
import { searchPublikPengumuman, type PengumumanItem } from "./pengumuman";
import {
  SERVICE_CATALOG,
  sanitizeSearchQuery,
  type ServiceCatalogItem,
} from "./search-catalog";

export interface KecamatanSearchResult {
  kecamatan: string;
  totalSasaran: number;
  totalDidampingi: number;
  capaian: number;
  diBawahTarget: boolean;
  periode: string;
}

export interface GlobalSearchResults {
  query: string;
  layanan: ServiceCatalogItem[];
  pengumuman: PengumumanItem[];
  faq: FaqItem[];
  kecamatan: KecamatanSearchResult[];
  totalHasil: number;
}

export function runGlobalSearch(rawQuery: string): GlobalSearchResults {
  const query = sanitizeSearchQuery(rawQuery);
  const qLower = query.toLowerCase();

  if (!qLower) {
    return {
      query: "",
      layanan: SERVICE_CATALOG,
      pengumuman: [],
      faq: [],
      kecamatan: [],
      totalHasil: SERVICE_CATALOG.length,
    };
  }

  // 1. Saring layanan & halaman
  const layanan = SERVICE_CATALOG.filter(
    (item) =>
      item.judul.toLowerCase().includes(qLower) ||
      item.deskripsi.toLowerCase().includes(qLower) ||
      item.kataKunci.toLowerCase().includes(qLower)
  );

  // 2. Saring Pengumuman & Agenda terbit (belum berakhir)
  const pengumuman = searchPublikPengumuman(query);

  // 3. Saring FAQ dari SQLite
  const faq = searchFaq(query);

  // 3. Saring kecamatan dari SQLite (hanya data agregat non-pribadi)
  const db = getDb();
  const kecRows = db
    .prepare(
      `SELECT kecamatan,
              SUM(sasaran) AS total_sasaran,
              SUM(didampingi) AS total_didampingi,
              MAX(periode) AS periode
       FROM pendampingan_kecamatan
       WHERE LOWER(kecamatan) LIKE ?
       GROUP BY kecamatan
       ORDER BY kecamatan ASC`
    )
    .all(`%${qLower}%`) as {
    kecamatan: string;
    total_sasaran: number;
    total_didampingi: number;
    periode: string;
  }[];

  const kecamatan: KecamatanSearchResult[] = kecRows.map((row) => {
    const capaian =
      row.total_sasaran > 0
        ? Math.round((row.total_didampingi / row.total_sasaran) * 1000) / 10
        : 0;
    return {
      kecamatan: row.kecamatan,
      totalSasaran: row.total_sasaran,
      totalDidampingi: row.total_didampingi,
      capaian,
      diBawahTarget: capaian < 70,
      periode: row.periode,
    };
  });

  return {
    query,
    layanan,
    pengumuman,
    faq,
    kecamatan,
    totalHasil: layanan.length + pengumuman.length + faq.length + kecamatan.length,
  };
}
