import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildCsvString, sanitizeCsvCell } from "../../src/lib/csv-utils";
import {
  buildFaskesExportCsv,
  buildPpidExportCsv,
  computePpidRekap,
  type FaskesExportInput,
  type PpidRekapItemInput,
} from "../../src/lib/admin-rekap";
import { PERLENGKAPAN_BAKU } from "../../src/lib/faskes-validation";

describe("Pengaman CSV (Anti CSV Injection & Format UTF-8 BOM)", () => {
  it("memberi awalan tanda kutip tunggal pada teks yang diawali =, +, -, atau @", () => {
    assert.equal(sanitizeCsvCell("=SUM(A1:A5)"), "'=SUM(A1:A5)");
    assert.equal(sanitizeCsvCell("+cmd|' /C calc'!A0"), "'+cmd|' /C calc'!A0");
    assert.equal(sanitizeCsvCell("-10+20"), "'-10+20");
    assert.equal(sanitizeCsvCell("@SUM(1+1)"), "'@SUM(1+1)");
    assert.equal(sanitizeCsvCell("  =HYPERLINK()"), "'  =HYPERLINK()");
  });

  it("TIDAK memberi awalan tanda kutip pada kolom angka (termasuk 0 dan koordinat negatif)", () => {
    assert.equal(sanitizeCsvCell(0), "0");
    assert.equal(sanitizeCsvCell(15), "15");
    assert.equal(sanitizeCsvCell(-6.9904), "-6.9904");
    assert.equal(sanitizeCsvCell(110.4229), "110.4229");
  });

  it("menghasilkan CSV berawalan UTF-8 BOM dengan pemisah koma dan CRLF", () => {
    const csv = buildCsvString(["Kolom A", "Kolom B"], [["Halo, dunia", 42]]);
    assert.equal(csv.startsWith("\uFEFF"), true);
    assert.ok(csv.includes('Kolom A,Kolom B\r\n"Halo, dunia",42\r\n'));
  });
});

describe("Penghitungan Rekap PPID & Ekspor CSV Admin", () => {
  const samplePpid: PpidRekapItemInput[] = [
    {
      nomorTiket: "PPID-2026-0001",
      kategoriPemohon: "Perorangan",
      status: "dikirim",
      createdAt: "2026-11-10T08:00:00.000Z",
      rincianInformasi: "=SUM(1,2) data peserta KB",
      riwayat: [
        { status: "diterima", createdAt: "2026-11-10T08:00:00.000Z" },
        { status: "diverifikasi", createdAt: "2026-11-11T08:00:00.000Z" },
        { status: "diproses", createdAt: "2026-11-12T08:00:00.000Z" },
        { status: "dikirim", createdAt: "2026-11-13T08:00:00.000Z" },
      ],
    },
    {
      nomorTiket: "PPID-2026-0002",
      kategoriPemohon: "Lembaga",
      status: "diterima",
      createdAt: "2026-12-01T09:00:00.000Z",
      rincianInformasi: "Jadwal safari KB",
      riwayat: [{ status: "diterima", createdAt: "2026-12-01T09:00:00.000Z" }],
    },
    {
      nomorTiket: "PPID-2026-0003",
      kategoriPemohon: "Kelompok Masyarakat",
      status: "diterima",
      createdAt: "2026-12-05T10:00:00.000Z",
      rincianInformasi: "Panduan TPK",
      riwayat: [{ status: "diterima", createdAt: "2026-12-05T10:00:00.000Z" }],
    },
  ];

  it("menghitung rekap per status dan per bulan dengan tepat", () => {
    const rekap = computePpidRekap(samplePpid);
    assert.equal(rekap.total, 3);

    const statusMap = Object.fromEntries(rekap.perStatus.map((s) => [s.status, s.jumlah]));
    assert.deepEqual(statusMap, {
      diterima: 2,
      diverifikasi: 0,
      diproses: 0,
      dikirim: 1,
    });

    assert.equal(rekap.perBulan.length, 2);
    assert.equal(rekap.perBulan[0].bulanKey, "2026-12");
    assert.equal(rekap.perBulan[0].total, 2);
    assert.equal(rekap.perBulan[0].diterima, 2);
    assert.equal(rekap.perBulan[1].bulanKey, "2026-11");
    assert.equal(rekap.perBulan[1].dikirim, 1);
  });

  it("ekspor CSV PPID tidak menyertakan kolom data pribadi terstruktur dan mengamankan formula", () => {
    const csv = buildPpidExportCsv(samplePpid);
    const headerLine = csv.slice(1).split("\r\n")[0];

    assert.equal(headerLine.includes("Nama"), false);
    assert.equal(headerLine.includes("Email"), false);
    assert.equal(headerLine.includes("HP"), false);
    assert.equal(headerLine.includes("Alamat"), false);
    assert.equal(headerLine.includes("NIK"), false);

    assert.ok(csv.includes("PPID-2026-0001"));
    assert.ok(csv.includes("\"'=SUM(1,2) data peserta KB\""));
  });

  it("ekspor CSV faskes menyertakan label layanan, 14 jumlah alat numerik, dan filter status aktif", () => {
    const sampleFaskes: FaskesExportInput[] = [
      {
        nama: "Puskesmas Contoh",
        aktif: true,
        alamat: "Jl. Contoh No. 1",
        kelurahan: "Sekayu",
        kecamatan: "Semarang Tengah",
        jenis: "Puskesmas",
        kepemilikan: "Pemkab/Pemkot",
        lat: -6.985,
        lng: 110.415,
        perlengkapan: PERLENGKAPAN_BAKU.map((p) => ({
          alat: p.alat,
          jumlah: p.alat === "IUD Kit" ? 4 : 0,
        })),
      },
      {
        nama: "Klinik Nonaktif",
        aktif: false,
        alamat: "Jl. Lama No. 2",
        kelurahan: "Pekunden",
        kecamatan: "Semarang Tengah",
        jenis: "Klinik Pratama",
        kepemilikan: "Swasta",
        lat: -6.986,
        lng: 110.416,
        perlengkapan: [],
      },
    ];

    const csvAktif = buildFaskesExportCsv(sampleFaskes, true);
    assert.ok(csvAktif.includes("Puskesmas Contoh"));
    assert.equal(csvAktif.includes("Klinik Nonaktif"), false);
    // Koordinat negatif & angka alat tidak diawali kutip tunggal
    assert.ok(csvAktif.includes(",-6.985,110.415,"));
    assert.equal(csvAktif.includes("'-6.985"), false);
    assert.ok(csvAktif.includes("IUD Kit (set)"));

    const csvSemua = buildFaskesExportCsv(sampleFaskes, false);
    assert.ok(csvSemua.includes("Klinik Nonaktif,Nonaktif"));
  });
});
