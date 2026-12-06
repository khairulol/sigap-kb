export type KelompokSasaran = "catin" | "bumil" | "pasca_salin" | "baduta";

export const KELOMPOK_SASARAN_LABELS: Record<KelompokSasaran, string> = {
  catin: "Calon Pengantin",
  bumil: "Ibu Hamil",
  pasca_salin: "Ibu Pasca Salin",
  baduta: "Anak di Bawah 2 Tahun (Baduta)",
};

export const KELOMPOK_SASARAN_SHORT: Record<KelompokSasaran, string> = {
  catin: "Calon Pengantin",
  bumil: "Ibu Hamil",
  pasca_salin: "Ibu Pasca Salin",
  baduta: "Baduta (< 2 Thn)",
};

export type StatusPpid = "diterima" | "diverifikasi" | "diproses" | "dikirim";

export const STATUS_PPID_LABELS: Record<StatusPpid, string> = {
  diterima: "Diterima",
  diverifikasi: "Diverifikasi",
  diproses: "Diproses",
  dikirim: "Dikirim",
};

export interface PendampinganRow {
  id: number;
  kecamatan: string;
  kelompok_sasaran: KelompokSasaran;
  sasaran: number;
  didampingi: number;
  periode: string;
  updated_at: string;
}

export interface RingkasanPendampingan {
  totalSasaran: number;
  totalDidampingi: number;
  rataRataCapaian: number;
  jumlahKecamatan: number;
  kecamatanDiBawah70: number;
  periode: string;
}

export interface FaqRow {
  id: number;
  kategori: string;
  pertanyaan: string;
  jawaban: string;
  kata_kunci: string;
  updated_at: string;
}
