import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { SERVICE_CATALOG } from "../../src/lib/search-catalog";

describe("Halaman Statis /pengaduan & Pencarian Global", () => {
  const pagePath = path.join(process.cwd(), "src", "app", "pengaduan", "page.tsx");
  const source = fs.readFileSync(pagePath, "utf8");

  it("memuat informasi kanal LAPORSEMAR, PPID, dan seluruh rincian kontak tanpa formulir atau database", () => {
    assert.ok(source.includes("Pengaduan dan Kontak"));
    assert.ok(source.includes("https://laporsemar.semarangkota.go.id/"));
    assert.ok(source.includes('target="_blank"'));
    assert.ok(source.includes('rel="noopener noreferrer"'));
    assert.ok(source.includes('href="/ppid"'));
    assert.ok(source.includes("Jl. Prof. Soedarto, SH No. 116, Banyumanik, Semarang"));
    assert.ok(source.includes("(024) 747416"));
    assert.ok(source.includes("(024) 7472221"));
    assert.ok(source.includes("disdaldukkb@gmail.com"));
    assert.ok(source.includes("085175142829"));
    assert.ok(source.includes("08.00"));
    assert.ok(source.includes("16.00"));
    assert.ok(source.includes("07.30"));
    assert.ok(source.includes("14.00"));

    // Pastikan tidak ada formulir atau akses database
    assert.equal(source.includes("<form"), false);
    assert.equal(source.includes("getDb"), false);
  });

  it("terdaftar di katalog pencarian global untuk kata kunci pengaduan, kontak, dan laporsemar", () => {
    const item = SERVICE_CATALOG.find((s) => s.href === "/pengaduan");
    assert.ok(item, "Entri /pengaduan harus ada di SERVICE_CATALOG");
    assert.ok(item.kataKunci.includes("laporsemar"));
    assert.ok(item.kataKunci.includes("kontak"));
    assert.ok(item.kataKunci.includes("whatsapp"));
  });
});
