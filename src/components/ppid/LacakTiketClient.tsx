"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Clock,
  FilePlus2,
  Loader2,
  Search,
  ShieldAlert,
} from "lucide-react";
import { PPID_STATUS_LABEL, PPID_STATUS_ORDER, type PpidStatus } from "@/lib/constants";
import type { PublicPpidDetail } from "@/lib/ppid";

interface LacakTiketClientProps {
  initialTiket?: string;
}

const STAGE_DESCRIPTION: Record<PpidStatus, string> = {
  diterima: "Permohonan telah masuk dan tercatat pada sistem PPID.",
  diverifikasi: "Petugas memeriksa kelengkapan dan kesesuaian permohonan.",
  diproses: "Unit terkait sedang menyiapkan informasi atau dokumen yang diminta.",
  dikirim: "Informasi selesai disiapkan dan dikirimkan sesuai pilihan pemohon.",
};

function formatTanggalWaktu(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function LacakTiketClient({ initialTiket = "" }: LacakTiketClientProps) {
  const [tiketInput, setTiketInput] = useState(initialTiket);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PublicPpidDetail | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rateLimited, setRateLimited] = useState(false);

  const trackTicket = useCallback(async (raw: string) => {
    const cleaned = raw.trim().toUpperCase();
    if (!cleaned) {
      setResult(null);
      setRateLimited(false);
      setErrorMsg(
        "Masukkan nomor tiket terlebih dahulu. Format penulisan: PPID-TAHUN-NOMOR (contoh: PPID-2026-0001)."
      );
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setRateLimited(false);

    try {
      const response = await fetch(`/api/ppid/${encodeURIComponent(cleaned)}`, {
        cache: "no-store",
      });
      const json = (await response.json()) as {
        data?: PublicPpidDetail;
        error?: string;
      };

      if (response.status === 429) {
        setResult(null);
        setRateLimited(true);
        setErrorMsg(
          json.error ||
            "Terlalu banyak percobaan pelacakan. Silakan tunggu sebentar sebelum mencoba lagi."
        );
        return;
      }

      if (!response.ok || !json.data) {
        setResult(null);
        setErrorMsg(
          json.error ||
            "Nomor tiket tidak ditemukan. Periksa kembali format penulisan PPID-tahun-nomor (contoh: PPID-2026-0001)."
        );
        return;
      }

      setResult(json.data);
    } catch {
      setResult(null);
      setErrorMsg("Gagal terhubung ke server. Pastikan server lokal berjalan lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialTiket.trim()) {
      trackTicket(initialTiket);
    }
  }, [initialTiket, trackTicket]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    trackTicket(tiketInput);
  }

  const currentIndex = result ? PPID_STATUS_ORDER.indexOf(result.status) : -1;

  return (
    <div className="space-y-6">
      {/* Formulir Input Nomor Tiket */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <label
          htmlFor="input-nomor-tiket"
          className="block text-sm font-semibold text-slate-900 dark:text-white"
        >
          Nomor Tiket PPID
        </label>
        <p id="hint-nomor-tiket" className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Gunakan format <span className="font-mono font-semibold">PPID-TAHUN-NOMOR</span>,
          misalnya <span className="font-mono font-semibold">PPID-2026-0001</span>.
        </p>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            id="input-nomor-tiket"
            type="text"
            value={tiketInput}
            onChange={(e) => setTiketInput(e.target.value)}
            aria-describedby="hint-nomor-tiket"
            placeholder="Contoh: PPID-2026-0001"
            className="h-11 flex-1 rounded-lg border border-slate-300 bg-white px-3.5 font-mono text-sm text-slate-900 uppercase placeholder:font-sans placeholder:normal-case placeholder:text-slate-500 focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Melacak...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" aria-hidden="true" />
                Lacak Status
              </>
            )}
          </button>
        </div>
      </form>

      {/* Pesan Error / Rate Limit */}
      {errorMsg && (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
            rateLimited
              ? "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-100"
              : "border-red-300 bg-red-50 text-red-950 dark:border-red-800 dark:bg-red-950/50 dark:text-red-100"
          }`}
        >
          {rateLimited ? (
            <ShieldAlert
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400"
              aria-hidden="true"
            />
          ) : (
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-red-700 dark:text-red-400"
              aria-hidden="true"
            />
          )}
          <div>
            <p className="font-bold">
              {rateLimited ? "Batas Percobaan Pelacakan Tercapai" : "Tiket Tidak Dapat Ditampilkan"}
            </p>
            <p className="mt-1 leading-relaxed">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Hasil Pelacakan (Tanpa Data Pribadi) */}
      {result && (
        <section
          aria-labelledby="hasil-pelacakan-heading"
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
            <div>
              <p className="text-xs font-semibold text-slate-600 uppercase dark:text-slate-400">
                Nomor Tiket
              </p>
              <h2
                id="hasil-pelacakan-heading"
                className="mt-0.5 font-mono text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-white"
              >
                {result.nomorTiket}
              </h2>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-teal-300 bg-teal-50 px-3.5 py-1.5 text-xs font-bold text-teal-900 dark:border-teal-700 dark:bg-teal-950 dark:text-teal-200">
              {result.status === "dikirim" ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Clock className="h-4 w-4" aria-hidden="true" />
              )}
              Status Saat Ini: {PPID_STATUS_LABEL[result.status]}
            </span>
          </div>

          {/* Ringkasan Permohonan (Bebas Data Pribadi) */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Ringkasan Permohonan
            </h3>
            <dl className="mt-3 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Rincian Informasi
                </dt>
                <dd className="mt-0.5 text-slate-900 dark:text-slate-100">
                  {result.rincianInformasi}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Tujuan Penggunaan
                </dt>
                <dd className="mt-0.5 text-slate-900 dark:text-slate-100">
                  {result.tujuanPenggunaan}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Cara Memperoleh &amp; Bentuk Salinan
                </dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {result.caraMemperoleh} · {result.bentukSalinan}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Cara Pengiriman
                </dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {result.caraPengiriman}
                </dd>
              </div>
            </dl>
          </div>

          {/* Garis Waktu 4 Tahap */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Garis Waktu Proses Permohonan
            </h3>
            <ol className="mt-4 space-y-3" aria-label="Tahapan status permohonan PPID">
              {PPID_STATUS_ORDER.map((stage, idx) => {
                const riwayatMatch = [...result.riwayat]
                  .reverse()
                  .find((r) => r.status === stage);
                const isCurrent = idx === currentIndex;
                const isCompleted = idx < currentIndex || (isCurrent && stage === "dikirim");

                return (
                  <li
                    key={stage}
                    aria-current={isCurrent ? "step" : undefined}
                    className={`rounded-xl border p-4 ${
                      isCurrent
                        ? "border-teal-500 bg-teal-50/70 dark:border-teal-500 dark:bg-teal-950/40"
                        : isCompleted
                        ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900 dark:bg-emerald-950/20"
                        : "border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/40"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 shrink-0">
                          {isCompleted ? (
                            <CheckCircle2
                              className="h-5 w-5 text-emerald-700 dark:text-emerald-400"
                              aria-hidden="true"
                            />
                          ) : isCurrent ? (
                            <Clock
                              className="h-5 w-5 text-teal-700 dark:text-teal-300"
                              aria-hidden="true"
                            />
                          ) : (
                            <Circle
                              className="h-5 w-5 text-slate-400 dark:text-slate-600"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              {idx + 1}. {PPID_STATUS_LABEL[stage]}
                            </p>
                            {isCurrent && (
                              <span className="rounded-full bg-teal-700 px-2.5 py-0.5 text-[11px] font-bold text-white dark:bg-teal-500 dark:text-slate-950">
                                {stage === "dikirim" ? "Tahap Akhir (Selesai)" : "Sedang Berjalan"}
                              </span>
                            )}
                            {!isCurrent && isCompleted && (
                              <span className="rounded-full border border-emerald-300 bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                                Selesai
                              </span>
                            )}
                            {!isCurrent && !isCompleted && (
                              <span className="rounded-full border border-slate-300 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                                Menunggu
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
                            {riwayatMatch?.catatan || STAGE_DESCRIPTION[stage]}
                          </p>
                        </div>
                      </div>

                      <div className="pl-8 text-xs font-medium text-slate-600 sm:pl-0 sm:text-right dark:text-slate-400">
                        {riwayatMatch ? formatTanggalWaktu(riwayatMatch.createdAt) : "Belum dimulai"}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      )}

      <div className="flex justify-start">
        <Link
          href="/ppid"
          className="inline-flex h-10 items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          Belum mengajukan permohonan? Buat permohonan PPID baru
        </Link>
      </div>
    </div>
  );
}
