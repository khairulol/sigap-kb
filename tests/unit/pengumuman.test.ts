import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { closeDb } from "../../src/lib/db";
import {
  buatSlugDasar,
  buatSlugUnik,
  formatTanggalIndonesia,
  splitParagrafTeks,
  validatePengumumanPayload,
} from "../../src/lib/pengumuman-validation";
import {
  createAdminPengumuman,
  deleteAdminPengumuman,
  getAdminPengumumanById,
  getAdminPengumumanList,
  getPengumumanBeranda,
  getPublikPengumumanBySlug,
  getPublikPengumumanList,
  searchPublikPengumuman,
  updateAdminPengumuman,
} from "../../src/lib/pengumuman";

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "sigap-pengumuman-test-"));
const tmpDb = path.join(tmpDir, "test.db");
const prevDbPath = process.env.PRIMADONA_DB_PATH;

before(() => {
  closeDb();
  process.env.PRIMADONA_DB_PATH = tmpDb;
});

after(() => {
  closeDb();
  if (prevDbPath === undefined) {
    delete process.env.PRIMADONA_DB_PATH;
  } else {
    process.env.PRIMADONA_DB_PATH = prevDbPath;
  }
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe("Validasi, Slug, dan Pemformatan Pengumuman", () => {
  it("menolak judul kosong, ringkasan > 200 karakter, dan tanggal berakhir < tanggal terbit", () => {
    const res = validatePengumumanPayload({
      judul: "   ",
      ringkasan: "a".repeat(201),
      isi: "Isi singkat.",
      kategori: "pengumuman",
      status: "terbit",
      disematkan: false,
      tanggalTerbit: "2026-12-10",
      tanggalBerakhir: "2026-12-09",
    });

    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.ok(res.errors.judul);
      assert.ok(res.errors.ringkasan);
      assert.ok(res.errors.tanggalBerakhir);
    }
  });

  it("menerima payload valid dengan ringkasan tepat 200 karakter dan tanggal berakhir sama dengan terbit", () => {
    const res = validatePengumumanPayload({
      judul: "Sosialisasi Layanan KB",
      ringkasan: "b".repeat(200),
      isi: "Paragraf pertama.\n\nParagraf kedua.",
      kategori: "agenda",
      status: "draf",
      disematkan: true,
      tanggalTerbit: "2026-12-10",
      tanggalBerakhir: "2026-12-10",
      tanggalKegiatan: "2026-12-15",
      lokasiKegiatan: "Aula pertemuan",
    });

    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.data.ringkasan.length, 200);
      assert.equal(res.data.disematkan, true);
      assert.equal(res.data.tanggalBerakhir, "2026-12-10");
    }
  });

  it("membuat slug otomatis dan unik saat terjadi tabrakan judul", () => {
    assert.equal(
      buatSlugDasar("Pengumuman: Layanan KB & Agenda!"),
      "pengumuman-layanan-kb-agenda"
    );
    assert.equal(
      buatSlugUnik("Jadwal Pelayanan", ["jadwal-pelayanan", "jadwal-pelayanan-2"]),
      "jadwal-pelayanan-3"
    );
  });

  it("memecah paragraf teks biasa dan memformat tanggal Indonesia", () => {
    const paragraf = splitParagrafTeks("Halo <script>alert(1)</script>\n\nParagraf 2");
    assert.equal(paragraf.length, 2);
    assert.equal(paragraf[0], "Halo <script>alert(1)</script>");
    assert.equal(formatTanggalIndonesia("2026-12-07"), "7 Desember 2026");
  });
});

describe("Aturan Tampil Publik, Pengurutan, dan Mutasi Admin Pengumuman", () => {
  const TODAY = "2026-12-07";

  it("menyembunyikan draf, arsip, dan pengumuman kedaluwarsa; menempatkan disematkan di atas; mengurutkan agenda terdekat", () => {
    // 1. Draf -> tidak boleh tampil di publik
    const draf = createAdminPengumuman({
      judul: "Draf Internal Rahasia",
      ringkasan: "Belum diterbitkan.",
      isi: "Konten draf.",
      kategori: "pengumuman",
      status: "draf",
      disematkan: true,
      tanggalTerbit: "2026-12-07",
    });
    assert.equal(draf.ok, true);

    // 2. Arsip -> tidak boleh tampil di publik
    const arsip = createAdminPengumuman({
      judul: "Arsip Lama",
      ringkasan: "Sudah diarsipkan.",
      isi: "Konten arsip.",
      kategori: "pengumuman",
      status: "arsip",
      disematkan: false,
      tanggalTerbit: "2026-12-01",
    });
    assert.equal(arsip.ok, true);

    // 3. Terbit tapi sudah berakhir -> tidak boleh tampil di publik
    const expired = createAdminPengumuman({
      judul: "Pengumuman Kedaluwarsa",
      ringkasan: "Sudah lewat masa berlaku.",
      isi: "Konten kedaluwarsa.",
      kategori: "layanan",
      status: "terbit",
      disematkan: true,
      tanggalTerbit: "2026-11-01",
      tanggalBerakhir: "2026-12-06",
    });
    assert.equal(expired.ok, true);

    // 4. Terbit terbaru biasa
    const terbaru = createAdminPengumuman({
      judul: "Pengumuman Terbaru Biasa",
      ringkasan: "Pengumuman reguler.",
      isi: "Isi reguler.",
      kategori: "pengumuman",
      status: "terbit",
      disematkan: false,
      tanggalTerbit: "2026-12-07",
      tanggalBerakhir: "2026-12-30",
    });
    assert.equal(terbaru.ok, true);

    // 5. Terbit lebih lama tapi disematkan -> harus tetap di urutan #1
    const pinned = createAdminPengumuman({
      judul: "Pengumuman Penting Disematkan",
      ringkasan: "Harus tampil paling atas.",
      isi: "Isi disematkan.",
      kategori: "pengumuman",
      status: "terbit",
      disematkan: true,
      tanggalTerbit: "2026-12-01",
      tanggalBerakhir: "2026-12-31",
    });
    assert.equal(pinned.ok, true);

    // 6 & 7. Dua agenda mendatang (jauh & dekat) -> agenda mendatang harus urut terdekat dulu
    const agendaJauh = createAdminPengumuman({
      judul: "Agenda Lebih Jauh",
      ringkasan: "Kegiatan akhir bulan.",
      isi: "Isi agenda jauh.",
      kategori: "agenda",
      status: "terbit",
      disematkan: false,
      tanggalTerbit: "2026-12-05",
      tanggalKegiatan: "2026-12-25",
    });
    assert.equal(agendaJauh.ok, true);

    const agendaDekat = createAdminPengumuman({
      judul: "Agenda Lebih Dekat",
      ringkasan: "Kegiatan minggu ini.",
      isi: "Isi agenda dekat.",
      kategori: "agenda",
      status: "terbit",
      disematkan: false,
      tanggalTerbit: "2026-12-04",
      tanggalKegiatan: "2026-12-10",
    });
    assert.equal(agendaDekat.ok, true);

    // Verifikasi daftar publik
    const pub = getPublikPengumumanList({ today: TODAY });
    const judulList = pub.items.map((i) => i.judul);

    assert.equal(judulList.includes("Draf Internal Rahasia"), false);
    assert.equal(judulList.includes("Arsip Lama"), false);
    assert.equal(judulList.includes("Pengumuman Kedaluwarsa"), false);
    assert.equal(judulList[0], "Pengumuman Penting Disematkan");
    assert.equal(pub.total, 4);

    // Agenda mendatang urut dari tanggal kegiatan terdekat
    assert.deepEqual(
      pub.agendaMendatang.map((a) => a.judul),
      ["Agenda Lebih Dekat", "Agenda Lebih Jauh"]
    );

    // Detail publik: draf tidak bisa diakses via slug
    if (draf.ok) {
      assert.equal(getPublikPengumumanBySlug(draf.data.slug, TODAY), null);
    }
    if (pinned.ok) {
      assert.equal(getPublikPengumumanBySlug(pinned.data.slug, TODAY)?.judul, "Pengumuman Penting Disematkan");
    }

    // Beranda maksimal 3 item terbaru, disematkan di atas
    const beranda = getPengumumanBeranda(3, TODAY);
    assert.equal(beranda.length, 3);
    assert.equal(beranda[0].judul, "Pengumuman Penting Disematkan");

    // Pencarian global hanya menemukan yang terbit & belum berakhir
    const searchDraf = searchPublikPengumuman("Rahasia", TODAY);
    assert.equal(searchDraf.length, 0);
    const searchAgenda = searchPublikPengumuman("Dekat", TODAY);
    assert.equal(searchAgenda.length, 1);

    // Ubah status draf -> terbit: langsung tampil di publik & Beranda
    if (draf.ok) {
      const published = updateAdminPengumuman(draf.data.id, { status: "terbit" });
      assert.equal(published.ok, true);
      const foundAfterPublish = getPublikPengumumanBySlug(draf.data.slug, TODAY);
      assert.equal(foundAfterPublish?.status, "terbit");
    }

    // Pengumuman kedaluwarsa tetap tersimpan di database admin (tidak dihapus otomatis)
    const adminListBeforeDelete = getAdminPengumumanList();
    assert.equal(
      adminListBeforeDelete.some((item) => item.judul === "Pengumuman Kedaluwarsa"),
      true
    );

    // Hapus manual berdasarkan ID
    assert.equal(deleteAdminPengumuman(0).ok, false);
    if (terbaru.ok) {
      const deleted = deleteAdminPengumuman(terbaru.data.id);
      assert.equal(deleted.ok, true);
      if (deleted.ok) {
        assert.equal(deleted.data.id, terbaru.data.id);
      }
      assert.equal(getAdminPengumumanById(terbaru.data.id), null);
      assert.equal(getPublikPengumumanBySlug(terbaru.data.slug, TODAY), null);

      const deleteAgain = deleteAdminPengumuman(terbaru.data.id);
      assert.equal(deleteAgain.ok, false);
      if (!deleteAgain.ok) {
        assert.equal(deleteAgain.status, 404);
      }
    }
  });
});
