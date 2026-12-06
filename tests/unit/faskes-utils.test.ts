import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  cleanNamaAlat,
  deriveLayananLabels,
  deriveLayananStatus,
  formatJarakKm,
  formatNamaAtauAlamat,
  hitungJarakKm,
} from "../../src/lib/faskes-utils";

describe("Utilitas Faskes KB (Layanan, Jarak, dan Perapian Teks)", () => {
  describe("Penurunan Label Layanan dari Perlengkapan (jumlah > 0)", () => {
    it("tidak menghitung layanan jika jumlah alat adalah 0", () => {
      const status = deriveLayananStatus([
        { alat: "Vasektomi Kit", jumlah: 0 },
        { alat: "Minilaparotomi Kit", jumlah: 0 },
        { alat: "Laparoskopi", jumlah: 0 },
        { alat: "IUD Kit", jumlah: 0 },
        { alat: "Implant Removal Kit", jumlah: 0 },
      ]);
      assert.deepEqual(status, {
        vasektomi: false,
        tubektomi: false,
        iud: false,
        implan: false,
      });
      assert.deepEqual(deriveLayananLabels([]), []);
    });

    it("menurunkan Vasektomi, Tubektomi (Minilaparotomi/Laparoskopi), IUD, dan Implan saat jumlah > 0", () => {
      const status1 = deriveLayananStatus([
        { alat: "7. Vasektomi Kit", jumlah: 2 },
        { alat: "8. Minilaparotomi Kit", jumlah: 1 },
        { alat: "5. IUD Kit", jumlah: 5 },
        { alat: "6. Implant Removal Kit", jumlah: 3 },
      ]);
      assert.deepEqual(status1, {
        vasektomi: true,
        tubektomi: true,
        iud: true,
        implan: true,
      });
      assert.deepEqual(
        deriveLayananLabels([
          { alat: "Vasektomi Kit", jumlah: 1 },
          { alat: "Laparoskopi", jumlah: 1 },
        ]),
        ["vasektomi", "tubektomi"]
      );
    });
  });

  describe("Perhitungan Jarak Haversine", () => {
    it("menghasilkan 0 km untuk dua koordinat identik", () => {
      const d = hitungJarakKm(-6.9904, 110.4229, -6.9904, 110.4229);
      assert.equal(d, 0);
      assert.equal(formatJarakKm(0.42), "420 m");
    });

    it("menghitung jarak wajar antara Simpang Lima dan Tembalang (sekitar 7–10 km)", () => {
      const d = hitungJarakKm(-6.9904, 110.4229, -7.0521, 110.4398);
      assert.ok(d > 6.5 && d < 8.5, `Jarak terhitung ${d} km seharusnya sekitar 7.1 km`);
      assert.ok(formatJarakKm(d).endsWith(" km"));
    });
  });

  describe("Perapian Nama, Alamat, Kelurahan, dan Nama Alat", () => {
    it("mengubah teks KAPITAL SEMUA menjadi Title Case sambil mempertahankan singkatan faskes", () => {
      assert.equal(formatNamaAtauAlamat("RS SMC TELOGOREJO"), "RS SMC Telogorejo");
      assert.equal(formatNamaAtauAlamat("TPMB BIDAN SITI   KB"), "TPMB Bidan Siti KB");
      assert.equal(formatNamaAtauAlamat("RS PKU MUHAMMADIYAH"), "RS PKU Muhammadiyah");
      assert.equal(formatNamaAtauAlamat("PEKUNDEN"), "Pekunden");
      assert.equal(formatNamaAtauAlamat("JL. DR. CIPTO NO. 10"), "Jl. dr. Cipto No. 10");
    });

    it("menghapus spasi berlebih dan nomor urut di depan nama alat", () => {
      assert.equal(cleanNamaAlat("1. Tensimeter & Stetoskop"), "Tensimeter & Stetoskop");
      assert.equal(cleanNamaAlat("14.  Sarana Komputer/Laptop "), "Sarana Komputer/Laptop");
      assert.equal(cleanNamaAlat("IUD Kit"), "IUD Kit");
    });
  });
});
