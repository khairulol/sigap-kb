"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  Power,
  RotateCcw,
  Search,
} from "lucide-react";
import { KECAMATAN_SEMARANG } from "@/lib/constants";
import { JENIS_FASKES_OPTIONS } from "@/lib/faskes-validation";
import { LAYANAN_FASKES_LIST } from "@/lib/faskes-utils";
import { getDisplayJenisLabel } from "@/components/faskes/faskes-markers";
import type { AdminFaskesDetail, AdminFaskesListItem } from "@/lib/admin-faskes";

interface AdminFaskesListProps {
  initialItems: AdminFaskesListItem[];
}

export function AdminFaskesList({ initialItems }: AdminFaskesListProps) {
  const [items, setItems] = useState<AdminFaskesListItem[]>(initialItems);
  const [query, setQuery] = useState("");
  const [kecamatan, setKecamatan] = useState("");
  const [jenis, setJenis] = useState("");
  const [statusFilter, setStatusFilter] = useState<"semua" | "aktif" | "nonaktif">("semua");

  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  // State dialog konfirmasi nonaktifkan yang aksesibel (tanpa window.confirm)
  const [confirmTarget, setConfirmTarget] = useState<AdminFaskesListItem | null>(null);
  const triggerButtonRef = useRef<HTMLButtonElement | null>(null);
  const confirmButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!confirmTarget) return;
    // Pindahkan fokus keyboard ke dalam dialog saat dibuka
    confirmButtonRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeConfirmDialog();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [confirmTarget]);

  function openDeactivateDialog(item: AdminFaskesListItem, btn: HTMLButtonElement) {
    triggerButtonRef.current = btn;
    setConfirmTarget(item);
  }

  function closeConfirmDialog() {
    setConfirmTarget(null);
    // Kembalikan fokus ke tombol semula saat dialog ditutup
    setTimeout(() => {
      triggerButtonRef.current?.focus();
    }, 0);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (kecamatan && item.kecamatan !== kecamatan) return false;
      if (jenis && item.jenis !== jenis) return false;
      if (statusFilter === "aktif" && !item.aktif) return false;
      if (statusFilter === "nonaktif" && item.aktif) return false;
      if (
        q &&
        !item.nama.toLowerCase().includes(q) &&
        !item.kelurahan.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [items, query, kecamatan, jenis, statusFilter]);

  async function runToggleStatus(item: AdminFaskesListItem, aksi: "nonaktifkan" | "aktifkan") {
    if (busyId !== null) return;
    setBusyId(item.id);
    setFeedback(null);

    try {
      const response = await fetch(`/api/admin/faskes/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aksi }),
      });

      const json = (await response.json()) as { data?: AdminFaskesDetail; error?: string };
      if (!response.ok || !json.data) {
        setFeedback({
          type: "error",
          text: json.error || "Gagal memperbarui status faskes.",
        });
        return;
      }

      const updated = json.data;
      setItems((prev) =>
        prev.map((row) =>
          row.id === updated.id
            ? { ...row, aktif: updated.aktif, updatedAt: updated.updatedAt }
            : row
        )
      );
      setFeedback({
        type: "ok",
        text:
          aksi === "nonaktifkan"
            ? `"${updated.nama}" berhasil dinonaktifkan dan tidak tampil di peta publik.`
            : `"${updated.nama}" berhasil diaktifkan kembali dan tampil di peta publik.`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Koneksi ke server terganggu. Coba lagi beberapa saat.",
      });
    } finally {
      setBusyId(null);
      if (aksi === "nonaktifkan") {
        closeConfirmDialog();
      }
    }
  }

  const aktifTotal = items.filter((i) => i.aktif).length;
  const nonaktifTotal = items.length - aktifTotal;

  return (
    <div className="space-y-5">
      {/* Header Aksi & Tambah */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Kelola Fasilitas Kesehatan (Faskes) KB
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Total <strong>{items.length}</strong> faskes ({aktifTotal} aktif, {nonaktifTotal}{" "}
            nonaktif). Perubahan langsung tercermin di <code>/faskes</code> dan{" "}
            <code>/pendampingan</code>.
          </p>
        </div>

        <Link
          href="/admin/faskes/tambah"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah Faskes
        </Link>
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

      {/* Panel Filter */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <label htmlFor="admin-faskes-q" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Cari Nama Faskes / Kelurahan
          </label>
          <div className="relative mt-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            <input
              id="admin-faskes-q"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ketik nama faskes..."
              className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 focus:border-teal-600 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        <div>
          <label htmlFor="admin-faskes-kec" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Kecamatan
          </label>
          <select
            id="admin-faskes-kec"
            value={kecamatan}
            onChange={(e) => setKecamatan(e.target.value)}
            className="mt-1 block h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">Semua Kecamatan</option>
            {KECAMATAN_SEMARANG.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="admin-faskes-jenis" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Jenis Faskes
          </label>
          <select
            id="admin-faskes-jenis"
            value={jenis}
            onChange={(e) => setJenis(e.target.value)}
            className="mt-1 block h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">Semua Jenis</option>
            {JENIS_FASKES_OPTIONS.map((j) => (
              <option key={j} value={j}>
                {getDisplayJenisLabel(j)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="admin-faskes-status" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Status
          </label>
          <select
            id="admin-faskes-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "semua" | "aktif" | "nonaktif")}
            className="mt-1 block h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="semua">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </select>
        </div>
      </div>

      <p aria-live="polite" className="text-xs font-semibold text-slate-600 dark:text-slate-400">
        Menampilkan {filtered.length} dari {items.length} faskes
      </p>

      {/* Tabel Daftar Faskes */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 uppercase dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
              <tr>
                <th scope="col" className="px-4 py-3.5">Faskes</th>
                <th scope="col" className="px-4 py-3.5">Kecamatan &amp; Jenis</th>
                <th scope="col" className="px-4 py-3.5">Layanan Aktif</th>
                <th scope="col" className="px-4 py-3.5">Status</th>
                <th scope="col" className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-600 dark:text-slate-400">
                    Tidak ada faskes yang cocok dengan filter saat ini.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className={!item.aktif ? "bg-slate-50/70 dark:bg-slate-950/40" : ""}>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-900 dark:text-white">{item.nama}</p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        {item.alamat}, Kel. {item.kelurahan}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {item.kecamatan}
                      </p>
                      <p className="text-slate-600 dark:text-slate-400">
                        {getDisplayJenisLabel(item.jenis)} · {item.kepemilikan}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {item.layananLabels.length === 0 ? (
                          <span className="text-xs text-slate-500 dark:text-slate-400">-</span>
                        ) : (
                          LAYANAN_FASKES_LIST.filter((l) => item.layananStatus[l.id]).map((l) => (
                            <span
                              key={l.id}
                              className="rounded bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-900 dark:bg-teal-950 dark:text-teal-200"
                            >
                              {l.label}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      {item.aktif ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          <Power className="h-3.5 w-3.5" aria-hidden="true" />
                          Nonaktif
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-2">
                        <Link
                          href={`/admin/faskes/${item.id}/edit`}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Ubah
                        </Link>

                        {item.aktif ? (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={(e) => openDeactivateDialog(item, e.currentTarget)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-400 bg-amber-50 px-3 text-xs font-semibold text-amber-950 hover:bg-amber-100 disabled:opacity-60 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200 dark:hover:bg-amber-900/50"
                          >
                            <Power className="h-3.5 w-3.5" aria-hidden="true" />
                            Nonaktifkan
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => runToggleStatus(item, "aktifkan")}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-3 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-600 dark:hover:bg-teal-500"
                          >
                            {busyId === item.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            Aktifkan kembali
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dialog Konfirmasi Nonaktifkan yang Aksesibel (Keyboard + Pembaca Layar, bukan window.confirm) */}
      {confirmTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeConfirmDialog();
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="dialog-nonaktif-judul"
            aria-describedby="dialog-nonaktif-desc"
            className="w-full max-w-md rounded-2xl border border-amber-300 bg-white p-6 shadow-xl dark:border-amber-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="dialog-nonaktif-judul"
                  className="text-base font-extrabold text-slate-900 dark:text-white"
                >
                  Nonaktifkan Faskes?
                </h2>
                <p
                  id="dialog-nonaktif-desc"
                  className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300"
                >
                  Faskes <strong>{confirmTarget.nama}</strong> (Kec. {confirmTarget.kecamatan})
                  akan disembunyikan dari peta publik <code>/faskes</code> dan jumlah faskes di{" "}
                  <code>/pendampingan</code>. Data tidak dihapus permanen dan dapat diaktifkan
                  kembali kapan saja.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={closeConfirmDialog}
                className="inline-flex h-10 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                Batal
              </button>
              <button
                ref={confirmButtonRef}
                type="button"
                disabled={busyId === confirmTarget.id}
                onClick={() => runToggleStatus(confirmTarget, "nonaktifkan")}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-amber-700 px-4 text-sm font-bold text-white hover:bg-amber-800 disabled:opacity-60"
              >
                {busyId === confirmTarget.id && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                Ya, Nonaktifkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
