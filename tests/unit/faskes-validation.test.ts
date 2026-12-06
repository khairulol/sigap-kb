import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { closeDb, getDb } from "../../src/lib/db";
import { getAllFaskesData, getFaskesCountByKecamatan } from "../../src/lib/faskes";
import {
  createAdminFaskes,
  toggleAdminFaskesAktif,
  updateAdminFaskes,
} from "../../src/lib/admin-faskes";
import {
  buildFaskesChangeSummary,
  PERLENGKAPAN_BAKU,
  validateFaskesFormInput,
  type FaskesFormRawInput,
} from "../../src/lib/faskes-validation";

function getMockFaskesForm(overrides: Partial<FaskesFormRawInput> = {}): FaskesFormRawInput {
  return {
    nama: "Klinik Pratama Uji Sehat",
    alamat: "Jl. Pemuda No. 123",
    kelurahan: "Sekayu",
    kecamatan: "Semarang Tengah",
    jenis: "Klinik Pratama",
    kepemilikan: "Swasta",
    lat: "-6.985",
    lng: "110.415",
    perlengkapan: PERLENGKAPAN_BAKU.map((baku) => ({
      alat: baku.alat,
      jumlah: baku.alat === "IUD Kit" ? 5 : 0,
    })),
    ...overrides,
  };
}

describe("Validasi Formulir & Koordinat Faskes Admin", () => {
  it("menerima input faskes yang valid lengkap dengan 14 perlengkapan", () => {
    const res = validateFaskesFormInput(getMockFaskesForm());
    assert.equal(res.ok, true);
    if (!res.ok) return;
    assert.equal(res.data.perlengkapan.length, 14);
    assert.equal(res.data.perlengkapan[4].satuan, "set");
  });

  it("menolak koordinat di luar wilayah Kota Semarang", () => {
    const resLat = validateFaskesFormInput(getMockFaskesForm({ lat: "-6.2000" }));
    assert.equal(resLat.ok, false);
    if (!resLat.ok) assert.ok(resLat.errors.lat);

    const resLng = validateFaskesFormInput(getMockFaskesForm({ lng: "106.8000" }));
    assert.equal(resLng.ok, false);
    if (!resLng.ok) assert.ok(resLng.errors.lng);
  });

  it("menolak kecamatan/jenis tidak valid dan jumlah perlengkapan negatif atau pecahan", () => {
    const bad = validateFaskesFormInput(
      getMockFaskesForm({
        kecamatan: "Kecamatan Fiktif",
        jenis: "Apotek",
        perlengkapan: PERLENGKAPAN_BAKU.map((b, idx) => ({
          alat: b.alat,
          jumlah: idx === 0 ? -1 : idx === 1 ? "2.5" : 0,
        })),
      })
    );
    assert.equal(bad.ok, false);
    if (bad.ok) return;
    assert.ok(bad.errors.kecamatan);
    assert.ok(bad.errors.jenis);
    assert.ok(bad.errors.alat_0);
    assert.ok(bad.errors.alat_1);
  });

  it("menyusun ringkasan perubahan kolom dan jumlah alat secara spesifik", () => {
    const validAfter = validateFaskesFormInput(
      getMockFaskesForm({
        kecamatan: "Tembalang",
        perlengkapan: PERLENGKAPAN_BAKU.map((b) => ({
          alat: b.alat,
          jumlah: b.alat === "IUD Kit" ? 8 : 0,
        })),
      })
    );
    assert.equal(validAfter.ok, true);
    if (!validAfter.ok) return;

    const summary = buildFaskesChangeSummary(
      {
        nama: "Klinik Pratama Uji Sehat",
        alamat: "Jl. Pemuda No. 123",
        kelurahan: "Sekayu",
        kecamatan: "Semarang Tengah",
        jenis: "Klinik Pratama",
        kepemilikan: "Swasta",
        lat: -6.985,
        lng: 110.415,
        perlengkapan: PERLENGKAPAN_BAKU.map((b) => ({
          alat: b.alat,
          jumlah: b.alat === "IUD Kit" ? 5 : 0,
        })),
      },
      validAfter.data
    );
    assert.ok(summary.includes("Kecamatan diubah"));
    assert.ok(summary.includes("Jumlah IUD Kit 5 menjadi 8"));
  });
});

describe("Transaksi Admin Faskes (Tambah, Duplikat, Ubah, Nonaktifkan, Aktifkan)", () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "primadona-faskes-admin-"));
  const tempDbPath = path.join(tempDir, "test.db");

  before(() => {
    process.env.PRIMADONA_DB_PATH = tempDbPath;
    getDb();
  });

  after(() => {
    closeDb();
    delete process.env.PRIMADONA_DB_PATH;
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("menambah faskes, menolak duplikat beda kapital/spasi, mengabaikan diri sendiri saat ubah, dan menyembunyikan saat nonaktif", () => {
    const v1 = validateFaskesFormInput(getMockFaskesForm());
    assert.equal(v1.ok, true);
    if (!v1.ok) return;

    // 1. Tambah faskes baru
    const created = createAdminFaskes(v1.data);
    assert.equal(created.ok, true);
    if (!created.ok) return;
    assert.equal(created.data.aktif, true);
    assert.equal(created.data.perlengkapan.length, 14);
    assert.equal(created.data.riwayat.length, 1);
    assert.equal(created.data.riwayat[0].aksi, "tambah");
    assert.equal(getAllFaskesData().items.length, 1);
    assert.equal(getFaskesCountByKecamatan()["Semarang Tengah"], 1);

    // 2. Duplikat nama (beda kapital & spasi berlebih) di kecamatan sama harus ditolak
    const vDup = validateFaskesFormInput(
      getMockFaskesForm({ nama: "  KLINIK   pratama uji sehat " })
    );
    assert.equal(vDup.ok, true);
    if (!vDup.ok) return;
    const dupRes = createAdminFaskes(vDup.data);
    assert.equal(dupRes.ok, false);
    if (!dupRes.ok) assert.equal(dupRes.statusCode, 409);

    // 3. Ubah faskes yang sama (abaikan diri sendiri saat cek duplikat) + ubah jumlah alat
    const vEdit = validateFaskesFormInput(
      getMockFaskesForm({
        perlengkapan: PERLENGKAPAN_BAKU.map((b) => ({
          alat: b.alat,
          jumlah: b.alat === "IUD Kit" ? 8 : b.alat === "Vasektomi Kit" ? 1 : 0,
        })),
      })
    );
    assert.equal(vEdit.ok, true);
    if (!vEdit.ok) return;
    const edited = updateAdminFaskes(created.data.id, vEdit.data);
    assert.equal(edited.ok, true);
    if (!edited.ok) return;
    assert.equal(edited.data.layananStatus.vasektomi, true);
    assert.ok(edited.data.riwayat[0].ringkasan.includes("Jumlah IUD Kit 5 menjadi 8"));
    assert.ok(edited.data.riwayat[0].ringkasan.includes("Jumlah Vasektomi Kit 0 menjadi 1"));

    // 4. Nonaktifkan -> hilang dari peta publik & jumlah /pendampingan
    const deactivated = toggleAdminFaskesAktif(created.data.id, false);
    assert.equal(deactivated.ok, true);
    assert.equal(getAllFaskesData().items.length, 0);
    assert.equal(getFaskesCountByKecamatan()["Semarang Tengah"], 0);

    // 5. Aktifkan kembali -> muncul lagi di peta publik & riwayat bertambah
    const reactivated = toggleAdminFaskesAktif(created.data.id, true);
    assert.equal(reactivated.ok, true);
    if (!reactivated.ok) return;
    assert.equal(getAllFaskesData().items.length, 1);
    assert.equal(reactivated.data.riwayat.length, 4);
    assert.equal(reactivated.data.riwayat[0].aksi, "aktifkan");
  });
});
