import { KECAMATAN_SEMARANG } from "./constants";

export interface ServiceCatalogItem {
  id: string;
  judul: string;
  deskripsi: string;
  href: string;
  kategori: "Layanan" | "Halaman" | "Kecamatan";
  kataKunci: string;
}

export const SERVICE_CATALOG: ServiceCatalogItem[] = [
  {
    id: "ppid-ajukan",
    judul: "Ajukan Permohonan Informasi Publik (PPID)",
    deskripsi: "Isi formulir permohonan data atau informasi layanan secara daring dan dapatkan nomor tiket.",
    href: "/ppid",
    kategori: "Layanan",
    kataKunci: "ppid permohonan informasi publik formulir daftar ajukan data dokumen",
  },
  {
    id: "ppid-lacak",
    judul: "Lacak Status Permohonan PPID",
    deskripsi: "Pantau perkembangan tiket PPID dari tahap diterima, diverifikasi, diproses, hingga dikirim.",
    href: "/ppid/lacak",
    kategori: "Layanan",
    kataKunci: "lacak status tiket ppid tracking progres cek",
  },
  {
    id: "pendampingan-dasbor",
    judul: "Dasbor Pendampingan Keluarga (TPK)",
    deskripsi: "Lihat capaian pendampingan keluarga di 16 kecamatan untuk catin, bumil, pasca salin, dan baduta.",
    href: "/pendampingan",
    kategori: "Layanan",
    kataKunci: "dasbor pendampingan keluarga tpk stunting kecamatan catin bumil pasca salin baduta 70%",
  },
  {
    id: "pendampingan-csv",
    judul: "Unduh Data Pendampingan (CSV)",
    deskripsi: "Ekspor data capaian pendampingan keluarga per kecamatan dalam format CSV sesuai kelompok sasaran.",
    href: "/pendampingan",
    kategori: "Layanan",
    kataKunci: "unduh download ekspor csv excel tabel data pendampingan",
  },
  {
    id: "pendampingan-kecamatan",
    judul: "Daftar 16 Kecamatan Kota Semarang",
    deskripsi: "Telusuri daftar lengkap 16 kecamatan Kota Semarang terurut alfabetis beserta capaiannya.",
    href: "/pendampingan?urut=nama",
    kategori: "Halaman",
    kataKunci: "daftar kecamatan 16 kecamatan semarang wilayah peta",
  },
  {
    id: "faskes-peta",
    judul: "Peta Faskes KB",
    deskripsi: "Temukan 104 fasilitas kesehatan KB di Kota Semarang dengan filter kecamatan, jenis, layanan, dan lokasi terdekat.",
    href: "/faskes",
    kategori: "Layanan",
    kataKunci: "peta faskes fasilitas kesehatan kb puskesmas rumah sakit klinik bidan mandiri lokasi terdekat vasektomi tubektomi iud implan",
  },
  {
    id: "layanan-kb-faq",
    judul: "FAQ Layanan KB",
    deskripsi: "Cari jawaban seputar syarat akseptor KB, biaya gratis, durasi layanan, Panah Asmara, dan bantuan protein.",
    href: "/layanan-kb",
    kategori: "Layanan",
    kataKunci: "faq layanan kb kontrasepsi gratis ktp kk panah asmara protein akseptor",
  },
  {
    id: "layanan-kb-cek-syarat",
    judul: "Cek Syarat Vasektomi (MOP) & Tubektomi (MOW)",
    deskripsi: "Periksa syarat awal layanan kontrasepsi mantap vasektomi (MOP) dan tubektomi (MOW) secara mandiri.",
    href: "/layanan-kb/cek-syarat",
    kategori: "Layanan",
    kataKunci: "cek syarat vasektomi mop tubektomi mow steril kontrasepsi mantap urologi obgyn",
  },
  {
    id: "pengumuman",
    judul: "Pengumuman & Agenda",
    deskripsi: "Lihat pengumuman terbaru, agenda kegiatan mendatang, dan informasi layanan KB Kota Semarang.",
    href: "/pengumuman",
    kategori: "Layanan",
    kataKunci: "pengumuman agenda kegiatan jadwal berita layanan info terbaru",
  },
  {
    id: "pengaduan",
    judul: "Pengaduan dan Kontak",
    deskripsi: "Panduan kanal pengaduan layanan (LAPORSEMAR), permohonan PPID, alamat kantor, telepon, email, WhatsApp, dan jam kerja.",
    href: "/pengaduan",
    kategori: "Layanan",
    kataKunci: "pengaduan kontak laporsemar aduan keluhan alamat telepon email whatsapp jam kerja banyumanik",
  },
  {
    id: "beranda",
    judul: "Beranda SIGAP KB",
    deskripsi: "Halaman utama SIGAP KB dengan ringkasan cepat pendampingan dan pintasan layanan.",
    href: "/",
    kategori: "Halaman",
    kataKunci: "beranda home utama sigap kb semarang",
  },
];

export const KECAMATAN_CATALOG: ServiceCatalogItem[] = KECAMATAN_SEMARANG.map((nama) => ({
  id: `kec-${nama.toLowerCase().replace(/\s+/g, "-")}`,
  judul: `Kecamatan ${nama}`,
  deskripsi: `Lihat capaian pendampingan keluarga Tim Pendamping Keluarga (TPK) wilayah Kecamatan ${nama}.`,
  href: "/pendampingan?urut=nama",
  kategori: "Kecamatan",
  kataKunci: `kecamatan ${nama.toLowerCase()} pendampingan tpk semarang`,
}));

export const SARAN_PENCARIAN_GLOBAL = [
  "PPID",
  "lacak tiket",
  "faskes",
  "pengumuman",
  "agenda",
  "pengaduan",
  "vasektomi",
  "tubektomi",
  "gratis",
  "unduh CSV",
  "Panah Asmara",
  "Genuk",
];

/**
 * Membersihkan input pencarian dari karakter kontrol dan tag HTML
 * agar aman dari celah XSS serta tidak membebani query.
 */
export function sanitizeSearchQuery(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
}

export function filterHeaderSuggestions(rawQuery: string, limit = 7): ServiceCatalogItem[] {
  const q = sanitizeSearchQuery(rawQuery).toLowerCase();
  if (!q) {
    return SERVICE_CATALOG.slice(0, 6);
  }

  const all = [...SERVICE_CATALOG, ...KECAMATAN_CATALOG];
  return all
    .filter(
      (item) =>
        item.judul.toLowerCase().includes(q) ||
        item.deskripsi.toLowerCase().includes(q) ||
        item.kataKunci.toLowerCase().includes(q)
    )
    .slice(0, limit);
}
