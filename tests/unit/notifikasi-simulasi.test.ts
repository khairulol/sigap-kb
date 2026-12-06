import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { closeDb, getDb } from "../../src/lib/db";
import {
  buildNotifikasiSimulasi,
  maskEmail,
  resolveKanalTujuanSimulasi,
} from "../../src/lib/notifikasi-simulasi";
import { createPpidPermohonan, getPublicPpidByTiket } from "../../src/lib/ppid";
import { validatePpidInput } from "../../src/lib/ppid-validation";
import { getAdminPpidByTiket, updateAdminPpidStatus } from "../../src/lib/admin-data";
import { buildPpidExportCsv } from "../../src/lib/admin-rekap";

describe("Notifikasi Simulasi PPID (Penyamaran & Pembuatan Pesan)", () => {
  it("menyamarkan alamat email tanpa menyisakan alamat utuh", () => {
    assert.equal(maskEmail("ahmad.fauzi@gmail.com"), "a***@gmail.com");
    assert.equal(maskEmail("B@contoh.id"), "b***@contoh.id");
    assert.equal(maskEmail("tidak-valid"), "***");
  });

  it("menentukan kanal & tujuan_samar sesuai cara_pengiriman", () => {
    assert.deepEqual(resolveKanalTujuanSimulasi("Email", "rina@contoh.id"), {
      kanal: "email",
      tujuanSamar: "r***@contoh.id",
    });
    assert.deepEqual(
      resolveKanalTujuanSimulasi("Ambil Langsung ke Kantor", "rina@contoh.id"),
      {
        kanal: "ambil langsung",
        tujuanSamar: "ambil langsung",
      }
    );
  });

  it("menyusun isi pesan dengan nomor tiket, status baru, catatan, dan tautan lacak tanpa data pribadi", () => {
    const msg = buildNotifikasiSimulasi({
      nomorTiket: "PPID-2026-0012",
      statusBaru: "diverifikasi",
      catatanAdmin: "Berkas sudah lengkap.",
      caraPengiriman: "Email",
      emailPemohon: "warga.rahasia@gmail.com",
    });

    assert.equal(msg.kanal, "email");
    assert.equal(msg.tujuanSamar, "w***@gmail.com");
    assert.ok(msg.subjek.includes("PPID-2026-0012"));
    assert.ok(msg.subjek.includes("Diverifikasi"));
    assert.ok(msg.isi.includes("PPID-2026-0012"));
    assert.ok(msg.isi.includes("Diverifikasi"));
    assert.ok(msg.isi.includes("Berkas sudah lengkap."));
    assert.ok(msg.isi.includes("/ppid/lacak?tiket=PPID-2026-0012"));
    assert.equal(msg.isi.includes("warga.rahasia@gmail.com"), false);
  });
});

describe("Transaksi Notifikasi Simulasi & Isolasi Publik (SQLite Temp)", () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "primadona-notif-"));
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

  it("membuat notifikasi simulasi saat pengajuan baru, maju tahap, dan mundur tahap tanpa bocor ke publik/CSV", () => {
    const v = validatePpidInput({
      namaLengkap: "Sari Rahasia",
      kategoriPemohon: "Perorangan",
      pekerjaan: "Mahasiswa",
      email: "sari.rahasia@contoh.id",
      telepon: "081299998888",
      alamatLengkap: "Jl. Rahasia No. 10, Semarang",
      nik: "3374010101990009",
      rincianInformasi: "Data peserta KB aktif kecamatan Tembalang.",
      tujuanPenggunaan: "Penelitian tugas akhir.",
      caraMemperoleh: "Membaca",
      bentukSalinan: "Softcopy",
      caraPengiriman: "Email",
    });
    assert.equal(v.ok, true);
    if (!v.ok) return;

    // 1. Pengajuan baru -> otomatis 1 notifikasi simulasi (diterima)
    const created = createPpidPermohonan(v.data, 2026);
    const admin1 = getAdminPpidByTiket(created.nomorTiket);
    assert.ok(admin1);
    assert.equal(admin1.notifikasiSimulasi.length, 1);
    assert.equal(admin1.notifikasiSimulasi[0].tujuanSamar, "s***@contoh.id");

    // 2. Admin maju tahap -> notifikasi simulasi ke-2
    const stepForward = updateAdminPpidStatus(
      created.nomorTiket,
      "diverifikasi",
      "Siap diproses.",
      false
    );
    assert.equal(stepForward.ok, true);
    if (!stepForward.ok) return;
    assert.equal(stepForward.data.notifikasiSimulasi.length, 2);

    // 3. Admin mundur tahap dengan konfirmasi -> notifikasi simulasi ke-3
    const stepBack = updateAdminPpidStatus(
      created.nomorTiket,
      "diterima",
      "Perlu cek ulang.",
      true
    );
    assert.equal(stepBack.ok, true);
    if (!stepBack.ok) return;
    assert.equal(stepBack.data.notifikasiSimulasi.length, 3);

    // 4. Pastikan tabel notifikasi_simulasi tidak pernah menyimpan email atau HP utuh
    const rawNotifs = getDb().prepare("SELECT * FROM notifikasi_simulasi").all();
    const serializedNotifs = JSON.stringify(rawNotifs);
    assert.equal(serializedNotifs.includes("sari.rahasia@contoh.id"), false);
    assert.equal(serializedNotifs.includes("081299998888"), false);

    // 5. Tidak muncul di respons publik maupun CSV rekap
    const pub = getPublicPpidByTiket(created.nomorTiket);
    assert.ok(pub);
    assert.equal("notifikasiSimulasi" in pub, false);

    const csv = buildPpidExportCsv([stepBack.data]);
    assert.equal(csv.includes("s***@contoh.id"), false);
    assert.equal(csv.includes("[SIMULASI]"), false);
  });
});
