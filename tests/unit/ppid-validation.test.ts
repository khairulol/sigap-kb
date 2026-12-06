import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatNomorTiket,
  isValidNomorTiketFormat,
  validatePpidInput,
  type PpidFieldName,
  type PpidFormInput,
} from "../../src/lib/ppid-validation";

function getMockPpidInput(overrides: Partial<PpidFormInput> = {}): PpidFormInput {
  return {
    namaLengkap: "Dewi Lestari",
    kategoriPemohon: "Perorangan",
    pekerjaan: "Mahasiswa",
    email: "dewi.lestari@contoh.id",
    telepon: "081234567890",
    alamatLengkap: "Jl. Pemuda No. 15, Semarang Tengah, Kota Semarang",
    nik: "3374010101990001",
    rincianInformasi: "Rekapitulasi data peserta KB aktif per kecamatan tahun 2025.",
    tujuanPenggunaan: "Bahan penelitian tugas akhir kampus.",
    caraMemperoleh: "Membaca",
    bentukSalinan: "Softcopy",
    caraPengiriman: "Email",
    ...overrides,
  };
}

describe("Validasi Formulir PPID & Format Nomor Tiket", () => {
  it("menerima input valid dan membuang NIK dari hasil tervalidasi", () => {
    const result = validatePpidInput(getMockPpidInput());
    assert.equal(result.ok, true);
    if (!result.ok) return;

    assert.equal(result.data.namaLengkap, "Dewi Lestari");
    assert.equal(result.data.email, "dewi.lestari@contoh.id");
    assert.equal("nik" in result.data, false);
  });

  it("menolak NIK jika tidak tepat 16 digit angka", () => {
    const invalidNiks = [
      "",
      "337401010199000", // 15 digit
      "33740101019900012", // 17 digit
      "337401010199000A", // mengandung huruf
      "3374 0101 0199 0001", // mengandung spasi
    ];

    for (const nik of invalidNiks) {
      const result = validatePpidInput(getMockPpidInput({ nik }));
      assert.equal(result.ok, false, `NIK "${nik}" seharusnya ditolak`);
      if (!result.ok) {
        assert.ok(result.errors.nik);
      }
    }
  });

  it("menolak format email yang tidak valid", () => {
    const invalidEmails = ["", "tanpa-at.com", "user@", "user@domain", "spasi @contoh.id"];
    for (const email of invalidEmails) {
      const result = validatePpidInput(getMockPpidInput({ email }));
      assert.equal(result.ok, false, `Email "${email}" seharusnya ditolak`);
      if (!result.ok) {
        assert.ok(result.errors.email);
      }
    }
  });

  it("menolak jika salah satu kolom wajib kosong", () => {
    const requiredFields: PpidFieldName[] = [
      "namaLengkap",
      "kategoriPemohon",
      "pekerjaan",
      "email",
      "telepon",
      "alamatLengkap",
      "nik",
      "rincianInformasi",
      "tujuanPenggunaan",
      "caraMemperoleh",
      "bentukSalinan",
      "caraPengiriman",
    ];

    for (const field of requiredFields) {
      const result = validatePpidInput(getMockPpidInput({ [field]: "" }));
      assert.equal(result.ok, false, `Kolom kosong "${field}" seharusnya ditolak`);
      if (!result.ok) {
        assert.ok(result.errors[field], `Pesan error untuk "${field}" harus ada`);
      }
    }
  });

  it("memformat dan memvalidasi pola nomor tiket PPID-TAHUN-NNNN", () => {
    assert.equal(formatNomorTiket(2026, 1), "PPID-2026-0001");
    assert.equal(formatNomorTiket(2026, 42), "PPID-2026-0042");
    assert.equal(formatNomorTiket(2026, 10000), "PPID-2026-10000");

    assert.equal(isValidNomorTiketFormat("PPID-2026-0001"), true);
    assert.equal(isValidNomorTiketFormat("ppid-2026-0005"), true);
    assert.equal(isValidNomorTiketFormat("PPID-26-0001"), false);
    assert.equal(isValidNomorTiketFormat("TIKET-2026-0001"), false);
    assert.equal(isValidNomorTiketFormat("PPID-2026-12"), false);
  });
});
