import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  evaluateMopMowEligibility,
  validateMopMowInput,
  type MopMowRawInput,
} from "../../src/lib/mop-mow-rules";

function getMockMopMowInput(overrides: Partial<MopMowRawInput> = {}): MopMowRawInput {
  return {
    metode: "vasektomi",
    usia: "30",
    jumlahAnak: "2",
    usiaAnakTerkecil: "2",
    domisiliSemarang: "ya",
    ...overrides,
  };
}

describe("Logika Syarat MOP (Vasektomi) & MOW (Tubektomi)", () => {
  describe("Kombinasi Nilai Batas Vasektomi (MOP): usia 29/30, anak 1/2, anak terkecil 1/2, domisili ya/tidak", () => {
    const usiaCases = [29, 30];
    const anakCases = [1, 2];
    const anakTerkecilCases = [1, 2];
    const domisiliCases: ("ya" | "tidak")[] = ["ya", "tidak"];

    for (const usia of usiaCases) {
      for (const jumlahAnak of anakCases) {
        for (const usiaAnakTerkecil of anakTerkecilCases) {
          for (const domisiliSemarang of domisiliCases) {
            const expectedPass =
              usia >= 30 &&
              jumlahAnak >= 2 &&
              usiaAnakTerkecil >= 2 &&
              domisiliSemarang === "ya";

            it(`vasektomi usia=${usia}, anak=${jumlahAnak}, anakTerkecil=${usiaAnakTerkecil}, domisili=${domisiliSemarang} -> ${
              expectedPass ? "MEMENUHI" : "BELUM MEMENUHI"
            }`, () => {
              const validated = validateMopMowInput(
                getMockMopMowInput({
                  metode: "vasektomi",
                  usia,
                  jumlahAnak,
                  usiaAnakTerkecil,
                  domisiliSemarang,
                })
              );
              assert.equal(validated.ok, true);
              if (!validated.ok) return;

              const result = evaluateMopMowEligibility(validated.data);
              assert.equal(result.memenuhiSyaratAwal, expectedPass);
              assert.equal(
                result.statusLabel,
                expectedPass ? "Memenuhi syarat awal" : "Belum memenuhi syarat awal"
              );
              assert.equal(result.syarat.length, 4);

              const map = Object.fromEntries(result.syarat.map((s) => [s.kode, s.terpenuhi]));
              assert.equal(map.domisili, domisiliSemarang === "ya");
              assert.equal(map.usia, usia >= 30);
              assert.equal(map.jumlah_anak, jumlahAnak >= 2);
              assert.equal(map.usia_anak_terkecil, usiaAnakTerkecil >= 2);
            });
          }
        }
      }
    }
  });

  describe("Kombinasi Nilai Batas Tubektomi (MOW): usia 29/30, anak 1/2, domisili ya/tidak", () => {
    const usiaCases = [29, 30];
    const anakCases = [1, 2];
    const domisiliCases: ("ya" | "tidak")[] = ["ya", "tidak"];

    for (const usia of usiaCases) {
      for (const jumlahAnak of anakCases) {
        for (const domisiliSemarang of domisiliCases) {
          const expectedPass = jumlahAnak >= 2 && domisiliSemarang === "ya";

          it(`tubektomi usia=${usia}, anak=${jumlahAnak}, domisili=${domisiliSemarang} -> ${
            expectedPass ? "MEMENUHI" : "BELUM MEMENUHI"
          }`, () => {
            const validated = validateMopMowInput(
              getMockMopMowInput({
                metode: "tubektomi",
                usia,
                jumlahAnak,
                usiaAnakTerkecil: null,
                domisiliSemarang,
              })
            );
            assert.equal(validated.ok, true);
            if (!validated.ok) return;

            const result = evaluateMopMowEligibility(validated.data);
            assert.equal(result.memenuhiSyaratAwal, expectedPass);
            assert.equal(result.syarat.length, 2);

            const map = Object.fromEntries(result.syarat.map((s) => [s.kode, s.terpenuhi]));
            assert.equal(map.domisili, domisiliSemarang === "ya");
            assert.equal(map.jumlah_anak, jumlahAnak >= 2);
          });
        }
      }
    }
  });

  describe("Validasi Masukan Tidak Valid atau Tidak Masuk Akal", () => {
    it("menolak kolom kosong", () => {
      const res = validateMopMowInput({
        metode: "vasektomi",
        usia: "",
        jumlahAnak: "",
        usiaAnakTerkecil: "",
        domisiliSemarang: "",
      });
      assert.equal(res.ok, false);
      if (res.ok) return;
      assert.ok(res.errors.usia);
      assert.ok(res.errors.jumlahAnak);
      assert.ok(res.errors.usiaAnakTerkecil);
      assert.ok(res.errors.domisiliSemarang);
    });

    it("menolak angka negatif dan nilai usia tidak masuk akal", () => {
      const resNeg = validateMopMowInput(
        getMockMopMowInput({ usia: -5, jumlahAnak: -1, usiaAnakTerkecil: -2 })
      );
      assert.equal(resNeg.ok, false);
      if (!resNeg.ok) {
        assert.ok(resNeg.errors.usia);
        assert.ok(resNeg.errors.jumlahAnak);
        assert.ok(resNeg.errors.usiaAnakTerkecil);
      }

      const resOld = validateMopMowInput(getMockMopMowInput({ usia: 150 }));
      assert.equal(resOld.ok, false);
      if (!resOld.ok) assert.ok(resOld.errors.usia);
    });

    it("menolak usia anak terkecil yang tidak masuk akal dibanding usia orang tua", () => {
      const res = validateMopMowInput(
        getMockMopMowInput({ usia: 30, jumlahAnak: 2, usiaAnakTerkecil: 25 })
      );
      assert.equal(res.ok, false);
      if (!res.ok) assert.ok(res.errors.usiaAnakTerkecil);
    });

    it("menolak usia anak terkecil > 0 jika jumlah anak adalah 0", () => {
      const res = validateMopMowInput(
        getMockMopMowInput({ usia: 32, jumlahAnak: 0, usiaAnakTerkecil: 2 })
      );
      assert.equal(res.ok, false);
      if (!res.ok) assert.ok(res.errors.usiaAnakTerkecil);
    });
  });
});
