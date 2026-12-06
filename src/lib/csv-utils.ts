/**
 * Pengaman sel CSV terhadap CSV Injection (Formula Injection).
 * - Nilai bertipe `number` TIDAK diberi awalan tanda kutip (agar angka & koordinat negatif tetap numerik).
 * - Nilai bertipe `string` yang diawali '=', '+', '-', '@', tab, atau CR diberi awalan tanda kutip tunggal (').
 * - Mengapit sel dengan tanda kutip ganda jika mengandung koma, kutip ganda, atau baris baru.
 */
export function sanitizeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";

  if (typeof value === "number") {
    return Number.isFinite(value) ? String(value) : "";
  }

  let str = String(value);

  // Lindungi kolom teks dari CSV injection (formula di Excel/LibreOffice)
  if (/^[=+\-@\t\r]/.test(str) || /^[\s]+[=+\-@]/.test(str)) {
    str = `'${str}`;
  }

  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Membangun string CSV berformat UTF-8 dengan BOM (\uFEFF),
 * pemisah koma (,), dan akhiran baris CRLF (\r\n) agar terbuka rapi di Excel.
 */
export function buildCsvString(
  headers: readonly string[],
  rows: readonly (readonly (string | number | null | undefined)[])[]
): string {
  const lines = [
    headers.map((h) => sanitizeCsvCell(h)).join(","),
    ...rows.map((row) => row.map((cell) => sanitizeCsvCell(cell)).join(",")),
  ];
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}
