"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Calendar,
  ExternalLink,
  Pencil,
  Pin,
  Plus,
  Search,
} from "lucide-react";
import type { PengumumanItem } from "@/lib/pengumuman";
import {
  formatTanggalIndonesia,
  getLabelKategoriPengumuman,
  getLabelStatusPengumuman,
  KATEGORI_PENGUMUMAN_LIST,
  STATUS_PENGUMUMAN_LIST,
  type KategoriPengumuman,
  type StatusPengumuman,
} from "@/lib/pengumuman-validation";

interface AdminPengumumanManagerProps {
  initialItems: PengumumanItem[];
}

function getStatusBadgeClass(status: StatusPengumuman): string {
  if (status === "terbit") {
    return "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200";
  }
  if (status === "arsip") {
    return "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";
  }
  return "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200";
}

export function AdminPengumumanManager({ initialItems }: AdminPengumumanManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState<PengumumanItem[]>(initialItems);
  const [filterStatus, setFilterStatus] = useState<StatusPengumuman | "semua">("semua");
  const [filterKategori, setFilterKategori] = useState<KategoriPengumuman | "semua">("semua");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const filtered = items.filter((item) => {
    if (filterStatus !== "semua" && item.status !== filterStatus) return false;
    if (filterKategori !== "semua" && item.kategori !== filterKategori) return false;
    const q = query.trim().toLowerCase();
    if (q) {
      const match =
        item.judul.toLowerCase().includes(q) ||
        item.ringkasan.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  async function handleStatusChange(item: PengumumanItem, nextStatus: StatusPengumuman) {
    if (item.status === nextStatus || busyId !== null) return;
    setBusyId(item.id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/pengumuman/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        item?: PengumumanItem;
        error?: string;
      };

      if (!res.ok || !json.item) {
        setFeedback({
          type: "error",
          text: json.error || "Gagal memperbarui status pengumuman.",
        });
        return;
      }

      setItems((prev) => prev.map((row) => (row.id === item.id ? json.item! : row)));
      setFeedback({
        type: "ok",
        text: `Status "${json.item.judul}" diubah menjadi ${getLabelStatusPengumuman(nextStatus)}.`,
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan saat memperbarui status.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header + Tombol Tambah */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Kelola Pengumuman &amp; Agenda
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Tambah, ubah, terbitkan, atau arsipkan pengumuman. Data tidak dihapus permanen.
          </p>
        </div>

        <Link
          href="/admin/pengumuman/tambah"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah Pengumuman
        </Link>
      </div>

      {/* Pesan Status */}
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "error"
              ? "border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200"
              : "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Filter Status, Kategori, dan Pencarian */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <label
            htmlFor="admin-filter-status"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Saring Status
          </label>
          <select
            id="admin-filter-status"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as StatusPengumuman | "semua")}
            className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="semua">Semua Status ({items.length})</option>
            {STATUS_PENGUMUMAN_LIST.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label} ({items.filter((i) => i.status === s.id).length})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="admin-filter-kategori"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Saring Kategori
          </label>
          <select
            id="admin-filter-kategori"
            value={filterKategori}
            onChange={(e) => setFilterKategori(e.target.value as KategoriPengumuman | "semua")}
            className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="semua">Semua Kategori</option>
            {KATEGORI_PENGUMUMAN_LIST.map((k) => (
              <option key={k.id} value={k.id}>
                {k.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="admin-search-pengumuman"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Cari Judul
          </label>
          <div className="relative mt-1.5">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="admin-search-pengumuman"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ketik judul atau slug..."
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400"
            />
          </div>
        </div>
      </div>

      {/* Daftar Item */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          Tidak ada pengumuman yang cocok dengan penyaring saat ini.
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((item) => (
            <li
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold ${getStatusBadgeClass(item.status)}`}
                    >
                      {getLabelStatusPengumuman(item.status)}
                    </span>
                    <span className="inline-flex items-center rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 font-semibold text-teal-900 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200">
                      {getLabelKategoriPengumuman(item.kategori)}
                    </span>
                    {item.disematkan && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal-700 px-2.5 py-0.5 font-semibold text-white dark:bg-teal-600">
                        <Pin className="h-3 w-3" aria-hidden="true" />
                        Disematkan
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                    {item.judul}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                    {item.ringkasan}
                  </p>

                  <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      Terbit: {formatTanggalIndonesia(item.tanggalTerbit)}
                    </span>
                    {item.tanggalBerakhir && (
                      <span>Berakhir: {formatTanggalIndonesia(item.tanggalBerakhir)}</span>
                    )}
                    {item.tanggalKegiatan && (
                      <span>Kegiatan: {formatTanggalIndonesia(item.tanggalKegiatan)}</span>
                    )}
                    <span className="font-mono text-[11px] text-slate-500">/{item.slug}</span>
                  </div>
                </div>

                {/* Tombol Aksi */}
                <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                  <Link
                    href={`/admin/pengumuman/${item.id}/edit`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Ubah
                  </Link>

                  {item.status === "terbit" && (
                    <Link
                      href={`/pengumuman/${item.slug}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-teal-300 bg-teal-50 px-3 text-xs font-semibold text-teal-900 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200 dark:hover:bg-teal-900/50"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      Lihat
                    </Link>
                  )}

                  <div
                    role="group"
                    aria-label={`Ubah status untuk ${item.judul}`}
                    className="inline-flex overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700"
                  >
                    {STATUS_PENGUMUMAN_LIST.map((s) => {
                      const active = item.status === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          disabled={active || busyId === item.id}
                          onClick={() => handleStatusChange(item, s.id)}
                          className={`h-9 px-2.5 text-xs font-semibold transition ${
                            active
                              ? "bg-teal-700 text-white dark:bg-teal-600"
                              : "bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
                          }`}
                        >
                          {s.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
