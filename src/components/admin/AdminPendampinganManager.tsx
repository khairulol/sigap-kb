"use client";

import { useMemo, useState } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Loader2, Save } from "lucide-react";
import { KELOMPOK_SASARAN_LIST, type KelompokSasaran } from "@/lib/constants";
import type { AdminPendampinganItem } from "@/lib/admin-data";

interface AdminPendampinganManagerProps {
  initialItems: AdminPendampinganItem[];
}

interface DraftRow {
  sasaran: string;
  didampingi: string;
}

export function AdminPendampinganManager({ initialItems }: AdminPendampinganManagerProps) {
  const [items, setItems] = useState<AdminPendampinganItem[]>(initialItems);
  const [kelompok, setKelompok] = useState<KelompokSasaran>("catin");
  const [drafts, setDrafts] = useState<Record<number, DraftRow>>(() => {
    const map: Record<number, DraftRow> = {};
    for (const item of initialItems) {
      map[item.id] = {
        sasaran: String(item.sasaran),
        didampingi: String(item.didampingi),
      };
    }
    return map;
  });

  const [savingId, setSavingId] = useState<number | null>(null);
  const [rowStatus, setRowStatus] = useState<
    Record<number, { type: "ok" | "error"; message: string }>
  >({});

  const visibleItems = useMemo(
    () => items.filter((item) => item.kelompokSasaran === kelompok),
    [items, kelompok]
  );

  function updateDraft(id: number, field: keyof DraftRow, value: string) {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] ?? { sasaran: "0", didampingi: "0" }),
        [field]: value,
      },
    }));
    setRowStatus((prev) => {
      if (!prev[id]) return prev;
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  }

  async function handleSave(item: AdminPendampinganItem) {
    const draft = drafts[item.id];
    if (!draft) return;

    const sasaranNum = Number(draft.sasaran.trim());
    const didampingiNum = Number(draft.didampingi.trim());

    if (
      draft.sasaran.trim() === "" ||
      !Number.isInteger(sasaranNum) ||
      sasaranNum < 0
    ) {
      setRowStatus((prev) => ({
        ...prev,
        [item.id]: {
          type: "error",
          message: "Jumlah sasaran harus berupa bilangan bulat dan tidak boleh negatif.",
        },
      }));
      return;
    }

    if (
      draft.didampingi.trim() === "" ||
      !Number.isInteger(didampingiNum) ||
      didampingiNum < 0
    ) {
      setRowStatus((prev) => ({
        ...prev,
        [item.id]: {
          type: "error",
          message: "Jumlah didampingi harus berupa bilangan bulat dan tidak boleh negatif.",
        },
      }));
      return;
    }

    if (didampingiNum > sasaranNum) {
      setRowStatus((prev) => ({
        ...prev,
        [item.id]: {
          type: "error",
          message: `Jumlah didampingi (${didampingiNum}) tidak boleh melebihi jumlah sasaran (${sasaranNum}).`,
        },
      }));
      return;
    }

    setSavingId(item.id);
    try {
      const response = await fetch("/api/admin/pendampingan", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: item.id,
          sasaran: sasaranNum,
          didampingi: didampingiNum,
        }),
      });

      const json = (await response.json()) as {
        data?: AdminPendampinganItem;
        error?: string;
      };

      if (!response.ok || !json.data) {
        setRowStatus((prev) => ({
          ...prev,
          [item.id]: {
            type: "error",
            message: json.error || "Gagal menyimpan perubahan data.",
          },
        }));
        return;
      }

      const updated = json.data;
      setItems((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
      setDrafts((prev) => ({
        ...prev,
        [updated.id]: {
          sasaran: String(updated.sasaran),
          didampingi: String(updated.didampingi),
        },
      }));
      setRowStatus((prev) => ({
        ...prev,
        [updated.id]: {
          type: "ok",
          message: `Tersimpan (${updated.capaian.toFixed(1)}%).`,
        },
      }));
    } catch {
      setRowStatus((prev) => ({
        ...prev,
        [item.id]: {
          type: "error",
          message: "Koneksi ke server terganggu. Coba simpan kembali.",
        },
      }));
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Pilihan 4 Kelompok Sasaran */}
      <div
        role="group"
        aria-label="Pilih kelompok sasaran yang akan diperbarui"
        className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4"
      >
        {KELOMPOK_SASARAN_LIST.map((tab) => {
          const active = tab.id === kelompok;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setKelompok(tab.id)}
              aria-pressed={active}
              className={`min-h-11 rounded-xl border px-4 py-2.5 text-left text-sm font-semibold transition ${
                active
                  ? "border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600"
                  : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tabel Edit 16 Kecamatan (Responsif untuk 360px & Desktop) */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 uppercase dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
              <tr>
                <th scope="col" className="px-4 py-3.5">Kecamatan</th>
                <th scope="col" className="px-4 py-3.5">Sasaran</th>
                <th scope="col" className="px-4 py-3.5">Didampingi</th>
                <th scope="col" className="px-4 py-3.5">Capaian</th>
                <th scope="col" className="px-4 py-3.5">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {visibleItems.map((item) => {
                const draft = drafts[item.id] ?? {
                  sasaran: String(item.sasaran),
                  didampingi: String(item.didampingi),
                };
                const sNum = Number(draft.sasaran);
                const dNum = Number(draft.didampingi);
                const previewCapaian =
                  Number.isFinite(sNum) && Number.isFinite(dNum) && sNum > 0 && dNum >= 0
                    ? Math.round((dNum / sNum) * 1000) / 10
                    : 0;
                const below70 = previewCapaian < 70;
                const status = rowStatus[item.id];
                const isChanged =
                  draft.sasaran !== String(item.sasaran) ||
                  draft.didampingi !== String(item.didampingi);

                return (
                  <tr key={item.id} className="align-top">
                    <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {item.kecamatan}
                      {status && (
                        <p
                          role="alert"
                          className={`mt-1.5 flex items-start gap-1 text-xs font-medium ${
                            status.type === "ok"
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-red-700 dark:text-red-400"
                          }`}
                        >
                          {status.type === "ok" ? (
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>{status.message}</span>
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <label htmlFor={`sasaran-${item.id}`} className="sr-only">
                        Sasaran Kecamatan {item.kecamatan}
                      </label>
                      <input
                        id={`sasaran-${item.id}`}
                        type="number"
                        min={0}
                        step={1}
                        value={draft.sasaran}
                        onChange={(e) => updateDraft(item.id, "sasaran", e.target.value)}
                        className="h-10 w-28 rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-medium text-slate-900 focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </td>

                    <td className="px-4 py-3">
                      <label htmlFor={`didampingi-${item.id}`} className="sr-only">
                        Didampingi Kecamatan {item.kecamatan}
                      </label>
                      <input
                        id={`didampingi-${item.id}`}
                        type="number"
                        min={0}
                        step={1}
                        value={draft.didampingi}
                        onChange={(e) => updateDraft(item.id, "didampingi", e.target.value)}
                        className="h-10 w-28 rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-medium text-slate-900 focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex flex-col gap-1">
                        <span
                          className={`font-bold tabular-nums ${
                            below70
                              ? "text-amber-800 dark:text-amber-300"
                              : "text-teal-800 dark:text-teal-300"
                          }`}
                        >
                          {previewCapaian.toLocaleString("id-ID", {
                            minimumFractionDigits: 1,
                            maximumFractionDigits: 1,
                          })}
                          %
                        </span>
                        {below70 && (
                          <span className="inline-flex w-fit items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-950 dark:bg-amber-900/70 dark:text-amber-100">
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            &lt; 70%
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={savingId === item.id}
                        onClick={() => handleSave(item)}
                        className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition disabled:opacity-60 ${
                          isChanged
                            ? "bg-teal-700 text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
                            : "border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        }`}
                      >
                        {savingId === item.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Save className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        Simpan
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
