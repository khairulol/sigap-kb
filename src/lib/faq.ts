import { getDb } from "./db";

export interface FaqItem {
  id: number;
  kategori: string;
  pertanyaan: string;
  jawaban: string;
  kataKunci: string;
}

export function getAllFaq(): FaqItem[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, kategori, pertanyaan, jawaban, kata_kunci
       FROM faq_kb
       ORDER BY id ASC`
    )
    .all() as {
    id: number;
    kategori: string;
    pertanyaan: string;
    jawaban: string;
    kata_kunci: string;
  }[];

  return rows.map((row) => ({
    id: row.id,
    kategori: row.kategori,
    pertanyaan: row.pertanyaan,
    jawaban: row.jawaban,
    kataKunci: row.kata_kunci,
  }));
}

export function searchFaq(query: string): FaqItem[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return getAllFaq();

  const db = getDb();
  const like = `%${trimmed}%`;
  const rows = db
    .prepare(
      `SELECT id, kategori, pertanyaan, jawaban, kata_kunci
       FROM faq_kb
       WHERE LOWER(pertanyaan) LIKE ?
          OR LOWER(jawaban) LIKE ?
          OR LOWER(kata_kunci) LIKE ?
       ORDER BY id ASC`
    )
    .all(like, like, like) as {
    id: number;
    kategori: string;
    pertanyaan: string;
    jawaban: string;
    kata_kunci: string;
  }[];

  return rows.map((row) => ({
    id: row.id,
    kategori: row.kategori,
    pertanyaan: row.pertanyaan,
    jawaban: row.jawaban,
    kataKunci: row.kata_kunci,
  }));
}
