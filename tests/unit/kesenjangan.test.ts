import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildKesenjanganCsv,
  computeKesenjanganData,
  type FaskesKesenjanganInput,
  type PendampinganKesenjanganInput,
} from "../../src/lib/kesenjangan";

const SAMPLE_KECAMATAN = ["Banyumanik", "Genuk", "Tugu"] as const;

const SAMPLE_FASKES: FaskesKesenjanganInput[] = [
  {
    kecamatan: "Banyumanik",
    aktif: true,
    perlengkapan: [
      { alat: "Vasektomi Kit", jumlah: 1 },
      { alat: "Minilaparotomi Kit", jumlah: 1 },
      { alat: "IUD Kit", jumlah: 3 },
      { alat: "Implant Removal Kit", jumlah: 2 },
    ],
  },
  {
    // Alat berjumlah 0 TIDAK boleh dihitung
    kecamatan: "Genuk",
    aktif: true,
    perlengkapan: [
      { alat: "Vasektomi Kit", jumlah: 0 },
      { alat: "Laparoskopi", jumlah: 0 },
      { alat: "IUD Kit", jumlah: 2 },
      { alat: "Implant Removal Kit", jumlah: 0 },
    ],
  },
  {
    // Faskes NONAKTIF harus diabaikan sepenuhnya
    kecamatan: "Genuk",
    aktif: false,
    perlengkapan: [
      { alat: "Vasektomi Kit", jumlah: 5 },
      { alat: "Minilaparotomi Kit", jumlah: 5 },
      { alat: "IUD Kit", jumlah: 5 },
      { alat: "Implant Removal Kit", jumlah: 5 },
    ],
  },
  // Tugu sengaja tanpa faskes sama sekali
];

const SAMPLE_PENDAMPINGAN: PendampinganKesenjanganInput[] = [
  { kecamatan: "Banyumanik", sasaran: 100, didampingi: 85, periode: "November 2026" },
  { kecamatan: "Banyumanik", sasaran: 100, didampingi: 85, periode: "November 2026" },
  { kecamatan: "Genuk", sasaran: 100, didampingi: 60, periode: "November 2026" },
  { kecamatan: "Tugu", sasaran: 100, didampingi: 65, periode: "November 2026" },
];

describe("Analisis Kesenjangan Layanan per Kecamatan (Fungsi Murni)", () => {
  it("menghitung kecamatan tanpa faskes sebagai 0, mengabaikan alat jumlah 0, dan mengabaikan faskes nonaktif", () => {
    const res = computeKesenjanganData({
      kecamatanList: SAMPLE_KECAMATAN,
      faskesList: SAMPLE_FASKES,
      pendampinganList: SAMPLE_PENDAMPINGAN,
      urut: "nama",
      layanan: "semua",
    });

    assert.equal(res.rows.length, 3);

    const banyumanik = res.rows.find((r) => r.kecamatan === "Banyumanik");
    const genuk = res.rows.find((r) => r.kecamatan === "Genuk");
    const tugu = res.rows.find((r) => r.kecamatan === "Tugu");

    assert.ok(banyumanik && genuk && tugu);

    // Banyumanik: 1 faskes aktif dengan 4 alat > 0, capaian 85%
    assert.equal(banyumanik.jumlahFaskes, 1);
    assert.equal(banyumanik.vasektomi, 1);
    assert.equal(banyumanik.tubektomi, 1);
    assert.equal(banyumanik.iud, 1);
    assert.equal(banyumanik.implan, 1);
    assert.equal(banyumanik.capaianPendampingan, 85);
    assert.equal(banyumanik.diBawah70, false);

    // Genuk: faskes nonaktif diabaikan -> hanya 1 faskes aktif, hanya IUD > 0
    assert.equal(genuk.jumlahFaskes, 1);
    assert.equal(genuk.vasektomi, 0);
    assert.equal(genuk.tubektomi, 0);
    assert.equal(genuk.iud, 1);
    assert.equal(genuk.implan, 0);
    assert.equal(genuk.capaianPendampingan, 60);
    assert.equal(genuk.diBawah70, true);

    // Tugu: 0 faskes
    assert.equal(tugu.jumlahFaskes, 0);
    assert.equal(tugu.vasektomi, 0);
    assert.equal(tugu.iud, 0);
    assert.equal(tugu.diBawah70, true);

    // Ringkasan kecamatan belum tercatat per layanan
    assert.deepEqual(res.ringkasan, {
      vasektomi: 2, // Genuk, Tugu
      tubektomi: 2, // Genuk, Tugu
      iud: 1, // Tugu
      implan: 2, // Genuk, Tugu
      totalKecamatan: 3,
    });
  });

  it("mendukung filter layanan (belum tercatat), pengurutan, dan ekspor CSV", () => {
    const filtered = computeKesenjanganData({
      kecamatanList: SAMPLE_KECAMATAN,
      faskesList: SAMPLE_FASKES,
      pendampinganList: SAMPLE_PENDAMPINGAN,
      urut: "capaian",
      layanan: "vasektomi",
    });

    // Hanya Genuk (60%) dan Tugu (65%), terurut capaian terendah
    assert.deepEqual(
      filtered.rows.map((r) => r.kecamatan),
      ["Genuk", "Tugu"]
    );

    const byFaskes = computeKesenjanganData({
      kecamatanList: SAMPLE_KECAMATAN,
      faskesList: SAMPLE_FASKES,
      pendampinganList: SAMPLE_PENDAMPINGAN,
      urut: "faskes",
      layanan: "semua",
    });
    assert.equal(byFaskes.rows[0].kecamatan, "Tugu");

    const csv = buildKesenjanganCsv(filtered);
    assert.ok(csv.includes("Kecamatan,Jumlah Faskes Aktif"));
    assert.ok(csv.includes("Genuk"));
    assert.ok(csv.includes("Belum tercatat (0)"));
    assert.ok(csv.includes("Di bawah 70%"));
  });
});
