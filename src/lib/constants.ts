export type KelompokSasaran = "catin" | "bumil" | "pasca_salin" | "baduta";

export type PpidStatus = "diterima" | "diverifikasi" | "diproses" | "dikirim";

export const KELOMPOK_SASARAN_LIST: {
  id: KelompokSasaran;
  label: string;
  singkat: string;
  deskripsi: string;
}[] = [
  {
    id: "catin",
    label: "Calon Pengantin",
    singkat: "Catin",
    deskripsi: "Pasangan yang akan menikah dan menerima skrining serta pendampingan pra-nikah.",
  },
  {
    id: "bumil",
    label: "Ibu Hamil",
    singkat: "Bumil",
    deskripsi: "Ibu hamil yang dipantau kesehatan, gizi, dan kesiapan persalinannya.",
  },
  {
    id: "pasca_salin",
    label: "Ibu Pasca Salin",
    singkat: "Pasca Salin",
    deskripsi: "Ibu pada masa nifas yang menerima pendampingan pemulihan dan KB pascapersalinan.",
  },
  {
    id: "baduta",
    label: "Anak di Bawah 2 Tahun",
    singkat: "Baduta (< 2 Th)",
    deskripsi: "Anak usia 0–23 bulan yang dipantau tumbuh kembang dan asupan gizinya.",
  },
];

export const KELOMPOK_SASARAN_MAP: Record<KelompokSasaran, string> = {
  catin: "Calon Pengantin",
  bumil: "Ibu Hamil",
  pasca_salin: "Ibu Pasca Salin",
  baduta: "Anak di Bawah 2 Tahun",
};

export const PPID_STATUS_ORDER: PpidStatus[] = [
  "diterima",
  "diverifikasi",
  "diproses",
  "dikirim",
];

export const PPID_STATUS_LABEL: Record<PpidStatus, string> = {
  diterima: "Diterima",
  diverifikasi: "Diverifikasi",
  diproses: "Diproses",
  dikirim: "Dikirim",
};

export const KECAMATAN_SEMARANG: string[] = [
  "Banyumanik",
  "Candisari",
  "Gajahmungkur",
  "Gayamsari",
  "Genuk",
  "Gunungpati",
  "Mijen",
  "Ngaliyan",
  "Pedurungan",
  "Semarang Barat",
  "Semarang Selatan",
  "Semarang Tengah",
  "Semarang Timur",
  "Semarang Utara",
  "Tembalang",
  "Tugu",
];

export const TARGET_CAPAIAN_MINIMAL = 70;
