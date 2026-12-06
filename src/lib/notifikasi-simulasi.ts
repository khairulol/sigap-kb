import { PPID_STATUS_LABEL, type PpidStatus } from "./constants";

export interface NotifikasiSimulasiPayload {
  kanal: "email" | "ambil langsung";
  tujuanSamar: string;
  subjek: string;
  isi: string;
}

/**
 * Menyamarkan alamat email agar tidak pernah tersimpan utuh di notifikasi_simulasi.
 * Contoh: "ahmad.fauzi@gmail.com" -> "a***@gmail.com"
 */
export function maskEmail(rawEmail: string): string {
  const cleaned = rawEmail.trim().toLowerCase();
  const atIdx = cleaned.indexOf("@");
  if (atIdx <= 0 || atIdx === cleaned.length - 1) {
    return "***";
  }

  const local = cleaned.slice(0, atIdx);
  const domain = cleaned.slice(atIdx + 1);
  const firstChar = local.charAt(0);
  return `${firstChar}***@${domain}`;
}

/**
 * Menentukan kanal dan tujuan tersamarkan berdasarkan cara_pengiriman.
 * - "Email" -> kanal "email", tujuan disamarkan (contoh: a***@gmail.com)
 * - Lainnya ("Ambil Langsung ke Kantor") -> kanal "ambil langsung", tujuan_samar "ambil langsung"
 */
export function resolveKanalTujuanSimulasi(
  caraPengiriman: string,
  emailPemohon: string
): { kanal: "email" | "ambil langsung"; tujuanSamar: string } {
  if (caraPengiriman.trim().toLowerCase() === "email") {
    return {
      kanal: "email",
      tujuanSamar: maskEmail(emailPemohon),
    };
  }
  return {
    kanal: "ambil langsung",
    tujuanSamar: "ambil langsung",
  };
}

/**
 * Menyusun pesan notifikasi simulasi tanpa data pribadi pemohon lain.
 * Hanya memuat nomor tiket, status baru, catatan admin (bila ada), dan tautan ke /ppid/lacak.
 */
export function buildNotifikasiSimulasi(params: {
  nomorTiket: string;
  statusBaru: PpidStatus;
  catatanAdmin?: string;
  caraPengiriman: string;
  emailPemohon: string;
}): NotifikasiSimulasiPayload {
  const { kanal, tujuanSamar } = resolveKanalTujuanSimulasi(
    params.caraPengiriman,
    params.emailPemohon
  );

  const labelStatus = PPID_STATUS_LABEL[params.statusBaru];
  const subjek = `[SIMULASI] Status Permohonan PPID ${params.nomorTiket}: ${labelStatus}`;
  const catatanClean = (params.catatanAdmin ?? "").trim();
  const trackUrl = `/ppid/lacak?tiket=${encodeURIComponent(params.nomorTiket)}`;

  const parts = [
    `Status permohonan informasi publik dengan nomor tiket ${params.nomorTiket} saat ini: ${labelStatus}.`,
  ];

  if (catatanClean) {
    parts.push(`Catatan: ${catatanClean}`);
  }

  parts.push(`Pantau perkembangan permohonan Anda melalui: ${trackUrl}`);

  return {
    kanal,
    tujuanSamar,
    subjek,
    isi: parts.join(" "),
  };
}
