"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  Search,
  User,
} from "lucide-react";
import { PPID_STATUS_LABEL, PPID_STATUS_ORDER, type PpidStatus } from "@/lib/constants";
import type { AdminPpidDetail } from "@/lib/admin-data";

interface AdminPpidManagerProps {
  initialItems: AdminPpidDetail[];
}

function formatTanggalWaktu(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function AdminPpidManager({ initialItems }: AdminPpidManagerProps) {
  const [items, setItems] = useState<AdminPpidDetail[]>(initialItems);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("semua");
  const [selectedTiket, setSelectedTiket] = useState<string>(initialItems[0]?.nomorTiket ?? "");

  const [catatan, setCatatan] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmBackOpen, setConfirmBackOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toUpperCase();
    return items.filter((item) => {
      const matchTiket = !q || item.nomorTiket.toUpperCase().includes(q);
      const matchStatus = statusFilter === "semua" || item.status === statusFilter;
      return matchTiket && matchStatus;
    });
  }, [items, query, statusFilter]);

  const selected = useMemo(
    () => items.find((i) => i.nomorTiket === selectedTiket) ?? filtered[0] ?? null,
    [items, selectedTiket, filtered]
  );

  const currentIdx = selected ? PPID_STATUS_ORDER.indexOf(selected.status) : -1;
  const nextStage: PpidStatus | null =
    currentIdx >= 0 && currentIdx < PPID_STATUS_ORDER.length - 1
      ? PPID_STATUS_ORDER[currentIdx + 1]
      : null;
  const prevStage: PpidStatus | null =
    currentIdx > 0 ? PPID_STATUS_ORDER[currentIdx - 1] : null;

  function handleSelectTicket(tiket: string) {
    setSelectedTiket(tiket);
    setCatatan("");
    setConfirmBackOpen(false);
    setFeedback(null);
  }

  async function submitStatusChange(targetStatus: PpidStatus, konfirmasiMundur: boolean) {
    if (!selected || saving) return;
    setSaving(true);
    setFeedback(null);

    try {
      const response = await fetch(`/api/admin/ppid/${encodeURIComponent(selected.nomorTiket)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: targetStatus,
          catatan: catatan.trim(),
          konfirmasiMundur,
        }),
      });

      const json = (await response.json()) as { data?: AdminPpidDetail; error?: string };

      if (!response.ok || !json.data) {
        setFeedback({
          type: "error",
          text: json.error || "Gagal memperbarui status permohonan.",
        });
        return;
      }

      const updated = json.data;
      setItems((prev) =>
        prev.map((item) => (item.nomorTiket === updated.nomorTiket ? updated : item))
      );
      setCatatan("");
      setConfirmBackOpen(false);
      setFeedback({
        type: "ok",
        text: `Status tiket ${updated.nomorTiket} berhasil diperbarui menjadi "${PPID_STATUS_LABEL[updated.status]}".`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Koneksi ke server gagal. Coba beberapa saat lagi.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Bilah Pencarian & Filter Status */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div className="relative flex-1">
          <label htmlFor="admin-ppid-search" className="sr-only">
            Cari nomor tiket PPID
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            id="admin-ppid-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nomor tiket (contoh: PPID-2026-0001)..."
            className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-3 font-mono text-sm text-slate-900 uppercase placeholder:font-sans placeholder:normal-case placeholder:text-slate-500 focus:border-teal-600 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Saring berdasarkan status">
          {(["semua", ...PPID_STATUS_ORDER] as const).map((st) => {
            const active = statusFilter === st;
            const label = st === "semua" ? "Semua" : PPID_STATUS_LABEL[st];
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                aria-pressed={active}
                className={`h-9 rounded-lg border px-3 text-xs font-semibold transition ${
                  active
                    ? "border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Layout 2 Kolom: Daftar Tiket (Kiri) + Detail & Aksi (Kanan) */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Daftar Tiket */}
        <div className="space-y-2.5 lg:col-span-5">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Menampilkan {filtered.length} dari {items.length} permohonan
          </p>

          {filtered.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              Tidak ada permohonan yang cocok dengan pencarian atau filter status.
            </div>
          ) : (
            <ul className="space-y-2">
              {filtered.map((item) => {
                const isSelected = selected?.nomorTiket === item.nomorTiket;
                return (
                  <li key={item.nomorTiket}>
                    <button
                      type="button"
                      onClick={() => handleSelectTicket(item.nomorTiket)}
                      aria-current={isSelected ? "true" : undefined}
                      className={`w-full rounded-xl border p-4 text-left transition ${
                        isSelected
                          ? "border-teal-600 bg-teal-50/70 shadow-xs dark:border-teal-500 dark:bg-teal-950/40"
                          : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                          {item.nomorTiket}
                        </span>
                        <span className="rounded-full border border-slate-300 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {PPID_STATUS_LABEL[item.status]}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {item.namaPemohon} ({item.kategoriPemohon})
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                        {item.rincianInformasi}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Detail Permohonan Terpilih */}
        <div className="lg:col-span-7">
          {!selected ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
              Pilih salah satu permohonan di sebelah kiri untuk melihat detail dan memperbarui statusnya.
            </div>
          ) : (
            <section
              aria-labelledby="detail-tiket-heading"
              className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
                    Detail Permohonan (Khusus Admin)
                  </p>
                  <h2
                    id="detail-tiket-heading"
                    className="font-mono text-xl font-extrabold text-slate-900 dark:text-white"
                  >
                    {selected.nomorTiket}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-300 bg-teal-50 px-3 py-1 text-xs font-bold text-teal-900 dark:border-teal-700 dark:bg-teal-950 dark:text-teal-200">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Tahap: {PPID_STATUS_LABEL[selected.status]}
                </span>
              </div>

              {feedback && (
                <div
                  role="alert"
                  className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
                    feedback.type === "ok"
                      ? "border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-100"
                      : "border-red-300 bg-red-50 text-red-950 dark:border-red-800 dark:bg-red-950/50 dark:text-red-100"
                  }`}
                >
                  {feedback.type === "ok" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700 dark:text-red-400" aria-hidden="true" />
                  )}
                  <p>{feedback.text}</p>
                </div>
              )}

              {/* Data Kontak Pemohon (Hanya Tampil di Admin) */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300">
                  <User className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                  Identitas &amp; Kontak Pemohon (Data Contoh — Hanya Admin)
                </h3>
                <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">Nama Lengkap</dt>
                    <dd className="font-semibold text-slate-900 dark:text-white">
                      {selected.namaPemohon}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">Kategori &amp; Pekerjaan</dt>
                    <dd className="font-medium text-slate-900 dark:text-white">
                      {selected.kategoriPemohon} · {selected.pekerjaan}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">Email</dt>
                    <dd className="break-all font-medium text-slate-900 dark:text-white">
                      {selected.emailPemohon}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">Nomor HP / WhatsApp</dt>
                    <dd className="font-mono font-medium text-slate-900 dark:text-white">
                      {selected.teleponPemohon}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-slate-500 dark:text-slate-400">Alamat Lengkap</dt>
                    <dd className="text-slate-800 dark:text-slate-200">
                      {selected.alamatLengkap}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Rincian Permohonan */}
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Rincian Informasi
                  </dt>
                  <dd className="mt-0.5 text-slate-900 dark:text-slate-100">
                    {selected.rincianInformasi}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Tujuan Penggunaan
                  </dt>
                  <dd className="mt-0.5 text-slate-900 dark:text-slate-100">
                    {selected.tujuanPenggunaan}
                  </dd>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Cara Memperoleh
                    </dt>
                    <dd className="font-medium text-slate-900 dark:text-white">
                      {selected.caraMemperoleh}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Bentuk Salinan
                    </dt>
                    <dd className="font-medium text-slate-900 dark:text-white">
                      {selected.bentukSalinan}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Cara Pengiriman
                    </dt>
                    <dd className="font-medium text-slate-900 dark:text-white">
                      {selected.caraPengiriman}
                    </dd>
                  </div>
                </div>
              </dl>

              {/* Panel Perbarui Status (Hanya Maju/Mundur 1 Tahap, Tanpa Lompat) */}
              <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-4 dark:border-teal-900 dark:bg-teal-950/30">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Perbarui Tahap Status
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Urutan tahap: Diterima → Diverifikasi → Diproses → Dikirim. Lompat tahap tidak
                  diizinkan; mundur ke tahap sebelumnya memerlukan konfirmasi.
                </p>

                <div className="mt-3">
                  <label
                    htmlFor="admin-catatan-status"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    Catatan Pembaruan (opsional, tampil di riwayat pelacakan)
                  </label>
                  <textarea
                    id="admin-catatan-status"
                    rows={2}
                    maxLength={500}
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    placeholder="Contoh: Berkas telah diperiksa dan diteruskan ke bidang terkait."
                    className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  {nextStage && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => submitStatusChange(nextStage, false)}
                      className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-4 text-xs font-bold text-white transition hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-600 dark:hover:bg-teal-500"
                    >
                      {saving ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      )}
                      Lanjut ke Tahap: {PPID_STATUS_LABEL[nextStage]}
                    </button>
                  )}

                  {prevStage && !confirmBackOpen && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => setConfirmBackOpen(true)}
                      className="inline-flex h-10 items-center gap-2 rounded-lg border border-amber-400 bg-amber-50 px-4 text-xs font-bold text-amber-950 transition hover:bg-amber-100 disabled:opacity-60 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200 dark:hover:bg-amber-900/50"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      Mundur ke Tahap: {PPID_STATUS_LABEL[prevStage]}
                    </button>
                  )}
                </div>

                {/* Konfirmasi Eksplisit untuk Mundur Tahap */}
                {prevStage && confirmBackOpen && (
                  <div
                    role="alertdialog"
                    aria-label="Konfirmasi mundur tahap status"
                    className="mt-3 rounded-xl border border-amber-400 bg-amber-50 p-3.5 text-xs text-amber-950 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-100"
                  >
                    <p className="flex items-center gap-1.5 font-bold">
                      <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Konfirmasi Mundur Tahap
                    </p>
                    <p className="mt-1">
                      Anda yakin ingin mengembalikan status tiket{" "}
                      <span className="font-mono font-bold">{selected.nomorTiket}</span> dari{" "}
                      <strong>{PPID_STATUS_LABEL[selected.status]}</strong> ke{" "}
                      <strong>{PPID_STATUS_LABEL[prevStage]}</strong>? Perubahan ini akan tercatat di
                      riwayat.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => submitStatusChange(prevStage, true)}
                        className="inline-flex h-9 items-center rounded-lg bg-amber-700 px-3.5 text-xs font-bold text-white hover:bg-amber-800 disabled:opacity-60"
                      >
                        Ya, Konfirmasi Mundur
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => setConfirmBackOpen(false)}
                        className="inline-flex h-9 items-center rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Riwayat Status */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Riwayat Perubahan Status ({selected.riwayat.length})
                </h3>
                <ol className="mt-2.5 space-y-2">
                  {[...selected.riwayat].reverse().map((step, idx) => (
                    <li
                      key={`${step.status}-${step.createdAt}-${idx}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {PPID_STATUS_LABEL[step.status]}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {formatTanggalWaktu(step.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-700 dark:text-slate-300">{step.catatan}</p>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Daftar Notifikasi Simulasi (Khusus Admin) */}
              <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                    <Mail className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                    Pesan Notifikasi Simulasi ({selected.notifikasiSimulasi.length})
                  </h3>
                  <span className="rounded-full border border-amber-400 bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-950 dark:border-amber-700 dark:bg-amber-950/70 dark:text-amber-200">
                    SIMULASI - tidak benar-benar terkirim
                  </span>
                </div>

                {selected.notifikasiSimulasi.length === 0 ? (
                  <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400">
                    Belum ada pesan notifikasi simulasi untuk tiket ini (akan terbentuk otomatis
                    saat permohonan baru diajukan atau saat status diperbarui).
                  </p>
                ) : (
                  <ol className="mt-3 space-y-2.5">
                    {selected.notifikasiSimulasi.map((notif) => (
                      <li
                        key={notif.id}
                        className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 text-xs dark:border-amber-900/80 dark:bg-amber-950/20"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">
                            Kanal: {notif.kanal} · Tujuan: <span className="font-mono">{notif.tujuanSamar}</span>
                          </span>
                          <span className="text-slate-500 dark:text-slate-400">
                            {formatTanggalWaktu(notif.waktu)}
                          </span>
                        </div>
                        <p className="mt-1 font-semibold text-slate-800 dark:text-slate-200">
                          {notif.subjek}
                        </p>
                        <p className="mt-1 leading-relaxed text-slate-700 dark:text-slate-300">
                          {notif.isi}
                        </p>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
