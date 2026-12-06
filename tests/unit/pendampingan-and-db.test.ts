import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { closeDb, getDb } from "../../src/lib/db";
import { createPpidPermohonan, getPublicPpidByTiket } from "../../src/lib/ppid";
import { validatePpidInput } from "../../src/lib/ppid-validation";
import {
  buildPendampinganCsv,
  getDataDasborPendampingan,
  hitungCapaian,
} from "../../src/lib/pendampingan";
import {
  updateAdminPendampingan,
  updateAdminPpidStatus,
} from "../../src/lib/admin-data";

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "primadona-unit-"));
const tempDbPath = path.join(tempDir, "test.db");

function getValidPayload(overrides: Record<string, string> = {}) {
  const res = validatePpidInput({
    namaLengkap: "Budi Uji",
    kategoriPemohon: "Perorangan",
    pekerjaan: "Peneliti",
    email: "budi.uji@contoh.id",
    telepon: "081234560999",
    alamatLengkap: "Jl. Pandanaran No. 99, Semarang Selatan",
    nik: "3374999988887777",
    rincianInformasi: "Data rekapitulasi pendampingan keluarga tahun berjalan.",
    tujuanPenggunaan: "Pengujian sistem prototipe.",
    caraMemperoleh: "Membaca",
    bentukSalinan: "Softcopy",
    caraPengiriman: "Email",
    ...overrides,
  });
  if (!res.ok) {
    throw new Error(`Factory payload tidak valid: ${JSON.stringify(res.errors)}`);
  }
  return res.data;
}

describe("Database SQLite, Tiket PPID, Capaian Pendampingan, dan Aturan Status Admin", () => {
  before(() => {
    process.env.PRIMADONA_DB_PATH = tempDbPath;
    const db = getDb();
    const now = new Date().toISOString();
    const stmt = db.prepare(
      `INSERT INTO pendampingan_kecamatan
        (kecamatan, kelompok_sasaran, sasaran, didampingi, periode, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    stmt.run("Genuk", "catin", 100, 69, "November 2026", now); // 69.0% (< 70%)
    stmt.run("Banyumanik", "catin", 100, 70, "November 2026", now); // 70.0% (memenuhi)
    stmt.run("Tugu", "catin", 0, 0, "November 2026", now); // sasaran 0 (edge case)
  });

  after(() => {
    closeDb();
    delete process.env.PRIMADONA_DB_PATH;
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  describe("Pembuatan Nomor Tiket PPID & Privasi NIK", () => {
    it("menghasilkan nomor tiket berformat PPID-TAHUN-NNNN, unik, dan berurutan saat dibuat berturut-turut", async () => {
      const [t1, t2, t3] = await Promise.all([
        Promise.resolve().then(() => createPpidPermohonan(getValidPayload(), 2026)),
        Promise.resolve().then(() => createPpidPermohonan(getValidPayload(), 2026)),
        Promise.resolve().then(() => createPpidPermohonan(getValidPayload(), 2026)),
      ]);

      assert.equal(t1.nomorTiket, "PPID-2026-0001");
      assert.equal(t2.nomorTiket, "PPID-2026-0002");
      assert.equal(t3.nomorTiket, "PPID-2026-0003");
      assert.equal(new Set([t1.nomorTiket, t2.nomorTiket, t3.nomorTiket]).size, 3);
    });

    it("tidak memiliki kolom NIK di database dan tidak menyimpan NIK di baris mana pun", () => {
      const db = getDb();
      const columns = db.prepare("PRAGMA table_info(ppid_permohonan)").all() as {
        name: string;
      }[];
      const colNames = columns.map((c) => c.name.toLowerCase());
      assert.equal(colNames.includes("nik"), false);

      const allRows = db.prepare("SELECT * FROM ppid_permohonan").all();
      const serialized = JSON.stringify(allRows);
      assert.equal(serialized.includes("3374999988887777"), false);
    });

    it("respons publik pelacakan tidak memuat data pribadi pemohon", () => {
      const pub = getPublicPpidByTiket("PPID-2026-0001");
      assert.ok(pub);
      const serialized = JSON.stringify(pub);
      assert.equal(serialized.includes("Budi Uji"), false);
      assert.equal(serialized.includes("budi.uji@contoh.id"), false);
      assert.equal(serialized.includes("081234560999"), false);
      assert.equal(serialized.includes("Pandanaran"), false);
      assert.equal(serialized.includes("3374999988887777"), false);
    });
  });

  describe("Aturan Perubahan Status PPID oleh Admin", () => {
    it("menolak lompat tahap (diterima -> diproses atau dikirim)", () => {
      const skipDiproses = updateAdminPpidStatus("PPID-2026-0001", "diproses", "coba lompat", false);
      assert.equal(skipDiproses.ok, false);
      if (!skipDiproses.ok) assert.equal(skipDiproses.statusCode, 400);

      const skipDikirim = updateAdminPpidStatus("PPID-2026-0001", "dikirim", "coba lompat", false);
      assert.equal(skipDikirim.ok, false);
      if (!skipDikirim.ok) assert.equal(skipDikirim.statusCode, 400);
    });

    it("mengizinkan maju satu tahap berurutan dan mencatat riwayat", () => {
      const step1 = updateAdminPpidStatus("PPID-2026-0001", "diverifikasi", "Berkas lengkap", false);
      assert.equal(step1.ok, true);
      if (!step1.ok) return;
      assert.equal(step1.data.status, "diverifikasi");
      assert.equal(step1.data.riwayat.length, 2);
      assert.equal(step1.data.riwayat[1].catatan, "Berkas lengkap");
    });

    it("menolak mundur ke tahap sebelumnya tanpa konfirmasi, dan mengizinkan jika dikonfirmasi", () => {
      const withoutConfirm = updateAdminPpidStatus("PPID-2026-0001", "diterima", "kembali", false);
      assert.equal(withoutConfirm.ok, false);
      if (!withoutConfirm.ok) assert.equal(withoutConfirm.statusCode, 400);

      const withConfirm = updateAdminPpidStatus("PPID-2026-0001", "diterima", "Revisi verifikasi", true);
      assert.equal(withConfirm.ok, true);
      if (!withConfirm.ok) return;
      assert.equal(withConfirm.data.status, "diterima");
      assert.equal(withConfirm.data.riwayat.length, 3);
    });
  });

  describe("Perhitungan Capaian Pendampingan & Penanda < 70%", () => {
    it("menghitung capaian dengan benar termasuk kasus sasaran 0 dan batas 70%", () => {
      assert.equal(hitungCapaian(0, 0), 0);
      assert.equal(hitungCapaian(69, 100), 69);
      assert.equal(hitungCapaian(70, 100), 70);
      assert.equal(hitungCapaian(298, 480), 62.1);

      const dasbor = getDataDasborPendampingan("catin", "terendah");
      const genuk = dasbor.items.find((i) => i.kecamatan === "Genuk");
      const banyumanik = dasbor.items.find((i) => i.kecamatan === "Banyumanik");
      const tugu = dasbor.items.find((i) => i.kecamatan === "Tugu");

      assert.equal(genuk?.diBawahTarget, true);
      assert.equal(banyumanik?.diBawahTarget, false);
      assert.equal(tugu?.capaian, 0);
      assert.equal(tugu?.diBawahTarget, true);

      const csv = buildPendampinganCsv(dasbor);
      assert.ok(csv.includes("Genuk"));
      assert.ok(csv.includes("Di bawah 70%"));
      assert.ok(csv.includes("Memenuhi target"));
    });

    it("menolak pembaruan admin jika didampingi > sasaran atau angka negatif", () => {
      const dasbor = getDataDasborPendampingan("catin", "nama");
      const genuk = dasbor.items.find((i) => i.kecamatan === "Genuk");
      assert.ok(genuk);

      const over = updateAdminPendampingan(genuk.id, 100, 101);
      assert.equal(over.ok, false);

      const neg = updateAdminPendampingan(genuk.id, -10, 5);
      assert.equal(neg.ok, false);

      const valid = updateAdminPendampingan(genuk.id, 100, 80);
      assert.equal(valid.ok, true);
      if (valid.ok) {
        assert.equal(valid.data.capaian, 80);
        assert.equal(valid.data.diBawahTarget, false);
      }
    });
  });
});
