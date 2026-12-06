"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Save } from "lucide-react";
import type { PengumumanItem } from "@/lib/pengumuman";
import {
  getTodayIsoDate,
  KATEGORI_PENGUMUMAN_LIST,
  STATUS_PENGUMUMAN_LIST,
  type KategoriPengumuman,
  type StatusPengumuman,
} from "@/lib/pengumuman-validation";

interface AdminPengumumanFormProps {
  mode: "create" | "edit";
  initialData?: PengumumanItem;
}

export function AdminPengumumanForm({ mode, initialData }: AdminPengumumanFormProps) {
  const router = useRouter();
  const [judul, setJudul] = useState(initialData?.judul ?? "");
  const [ringkasan, setRingkasan] = useState(initialData?.ringkasan ?? "");
  const [isi, setIsi] = useState(initialData?.isi ?? "");
  const [kategori, setKategori] = useState<KategoriPengumuman>(
    initialData?.kategori ?? "pengumuman"
  );
  const [status, setStatus] = useState<StatusPengumuman>(initialData?.status ?? "draf");
  const [disematkan, setDisematkan] = useState<boolean>(initialData?.disematkan ?? false);
  const [tanggalTerbit, setTanggalTerbit] = useState(
    initialData?.tanggalTerbit ?? getTodayIsoDate()
  );
  const [tanggalBerakhir, setTanggalBerakhir] = useState(initialData?.tanggalBerakhir ?? "");
  const [tanggalKegiatan, setTanggalKegiatan] = useState(initialData?.tanggalKegiatan ?? "");
  const [lokasiKegiatan, setLokasiKegiatan] = useState(initialData?.lokasiKegiatan ?? "");

  const [submitting, setSubmitting] = useState(false);
  const [errorSummary, setErrorSummary] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setErrorSummary(null);
    setFieldErrors({});

    const payload = {
      judul,
      ringkasan,
      isi,
      kategori,
      status,
      disematkan,
      tanggalTerbit,
      tanggalBerakhir: tanggalBerakhir || null,
      tanggalKegiatan: tanggalKegiatan || null,
      lokasiKegiatan: lokasiKegiatan || null,
    };

    try {
      const url =
        mode === "create"
          ? "/api/admin/pengumuman"
          : `/api/admin/pengumuman/${initialData?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = (await res.json().catch(() => ({}))) as {
        item?: PengumumanItem;
        error?: string;
        errors?: Record<string, string>;
      };

      if (!res.ok || !json.item) {
        setErrorSummary(json.error || "Gagal menyimpan pengumuman.");
        if (json.errors) setFieldErrors(json.errors);
        return;
      }

      router.push("/admin/pengumuman");
      router.refresh();
    } catch {
      setErrorSummary("Terjadi gangguan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputBase =
    "mt-1.5 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-teal-600 focus:outline-none dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400";
  const borderNormal = "border-slate-300 dark:border-slate-700";
  const borderError = "border-red-500 dark:border-red-500";

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/admin/pengumuman"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Daftar Pengumuman
        </Link>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {mode === "create" ? "Tambah Pengumuman / Agenda" : "Ubah Pengumuman / Agenda"}
        </h1>
        {mode === "edit" && initialData && (
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Slug saat ini: <code className="font-mono">/pengumuman/{initialData.slug}</code>
          </p>
        )}
      </div>

      {errorSummary && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-900 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200"
        >
          {errorSummary}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Judul */}
        <div>
          <label htmlFor="field-judul" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
            Judul <span className="text-red-600 dark:text-red-400">*</span>
          </label>
          <input
            id="field-judul"
            name="judul"
            type="text"
            required
            maxLength={180}
            value={judul}
            onChange={(e) => setJudul(e.target.value)}
            aria-invalid={Boolean(fieldErrors.judul)}
            aria-describedby={fieldErrors.judul ? "err-judul" : undefined}
            placeholder="Judul pengumuman atau agenda"
            className={`${inputBase} ${fieldErrors.judul ? borderError : borderNormal}`}
          />
          {fieldErrors.judul && (
            <p id="err-judul" className="mt-1 text-xs font-medium text-red-700 dark:text-red-400">
              {fieldErrors.judul}
            </p>
          )}
        </div>

        {/* Ringkasan */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="field-ringkasan"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              Ringkasan (maks. 200 karakter){" "}
              <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <span
              className={`text-xs tabular-nums ${
                ringkasan.length > 200
                  ? "font-bold text-red-700 dark:text-red-400"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              {ringkasan.length}/200
            </span>
          </div>
          <textarea
            id="field-ringkasan"
            name="ringkasan"
            rows={2}
            required
            maxLength={200}
            value={ringkasan}
            onChange={(e) => setRingkasan(e.target.value)}
            aria-invalid={Boolean(fieldErrors.ringkasan)}
            aria-describedby={fieldErrors.ringkasan ? "err-ringkasan" : undefined}
            placeholder="Ringkasan singkat yang tampil di daftar pengumuman dan Beranda"
            className={`${inputBase} ${fieldErrors.ringkasan ? borderError : borderNormal}`}
          />
          {fieldErrors.ringkasan && (
            <p id="err-ringkasan" className="mt-1 text-xs font-medium text-red-700 dark:text-red-400">
              {fieldErrors.ringkasan}
            </p>
          )}
        </div>

        {/* Isi */}
        <div>
          <label htmlFor="field-isi" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
            Isi Pengumuman <span className="text-red-600 dark:text-red-400">*</span>
          </label>
          <textarea
            id="field-isi"
            name="isi"
            rows={7}
            required
            value={isi}
            onChange={(e) => setIsi(e.target.value)}
            aria-invalid={Boolean(fieldErrors.isi)}
            aria-describedby="hint-isi"
            placeholder="Tulis isi lengkap dalam teks biasa. Pisahkan paragraf dengan satu baris kosong."
            className={`${inputBase} ${fieldErrors.isi ? borderError : borderNormal}`}
          />
          <p id="hint-isi" className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Teks biasa saja (tag HTML tidak diproses demi keamanan). Pisahkan paragraf dengan baris
            kosong.
          </p>
          {fieldErrors.isi && (
            <p className="mt-1 text-xs font-medium text-red-700 dark:text-red-400">
              {fieldErrors.isi}
            </p>
          )}
        </div>

        {/* Kategori & Status */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="field-kategori"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              Kategori <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <select
              id="field-kategori"
              name="kategori"
              value={kategori}
              onChange={(e) => setKategori(e.target.value as KategoriPengumuman)}
              className={`${inputBase} h-10 ${fieldErrors.kategori ? borderError : borderNormal}`}
            >
              {KATEGORI_PENGUMUMAN_LIST.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.label}
                </option>
              ))}
            </select>
            {fieldErrors.kategori && (
              <p className="mt-1 text-xs font-medium text-red-700 dark:text-red-400">
                {fieldErrors.kategori}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="field-status"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              Status <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <select
              id="field-status"
              name="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as StatusPengumuman)}
              className={`${inputBase} h-10 ${fieldErrors.status ? borderError : borderNormal}`}
            >
              {STATUS_PENGUMUMAN_LIST.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            {fieldErrors.status && (
              <p className="mt-1 text-xs font-medium text-red-700 dark:text-red-400">
                {fieldErrors.status}
              </p>
            )}
          </div>
        </div>

        {/* Tanggal Terbit & Tanggal Berakhir */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="field-tanggalTerbit"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              Tanggal Terbit <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              id="field-tanggalTerbit"
              name="tanggalTerbit"
              type="date"
              required
              value={tanggalTerbit}
              onChange={(e) => setTanggalTerbit(e.target.value)}
              aria-invalid={Boolean(fieldErrors.tanggalTerbit)}
              className={`${inputBase} h-10 ${fieldErrors.tanggalTerbit ? borderError : borderNormal}`}
            />
            {fieldErrors.tanggalTerbit && (
              <p className="mt-1 text-xs font-medium text-red-700 dark:text-red-400">
                {fieldErrors.tanggalTerbit}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="field-tanggalBerakhir"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              Tanggal Berakhir (opsional)
            </label>
            <input
              id="field-tanggalBerakhir"
              name="tanggalBerakhir"
              type="date"
              value={tanggalBerakhir}
              onChange={(e) => setTanggalBerakhir(e.target.value)}
              aria-invalid={Boolean(fieldErrors.tanggalBerakhir)}
              className={`${inputBase} h-10 ${fieldErrors.tanggalBerakhir ? borderError : borderNormal}`}
            />
            {fieldErrors.tanggalBerakhir && (
              <p className="mt-1 text-xs font-medium text-red-700 dark:text-red-400">
                {fieldErrors.tanggalBerakhir}
              </p>
            )}
          </div>
        </div>

        {/* Tanggal Kegiatan & Lokasi Kegiatan */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="field-tanggalKegiatan"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              Tanggal Kegiatan (opsional, untuk agenda)
            </label>
            <input
              id="field-tanggalKegiatan"
              name="tanggalKegiatan"
              type="date"
              value={tanggalKegiatan}
              onChange={(e) => setTanggalKegiatan(e.target.value)}
              aria-invalid={Boolean(fieldErrors.tanggalKegiatan)}
              className={`${inputBase} h-10 ${fieldErrors.tanggalKegiatan ? borderError : borderNormal}`}
            />
            {fieldErrors.tanggalKegiatan && (
              <p className="mt-1 text-xs font-medium text-red-700 dark:text-red-400">
                {fieldErrors.tanggalKegiatan}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="field-lokasiKegiatan"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              Lokasi Kegiatan (opsional)
            </label>
            <input
              id="field-lokasiKegiatan"
              name="lokasiKegiatan"
              type="text"
              maxLength={200}
              value={lokasiKegiatan}
              onChange={(e) => setLokasiKegiatan(e.target.value)}
              aria-invalid={Boolean(fieldErrors.lokasiKegiatan)}
              placeholder="Contoh: Aula pertemuan kecamatan setempat"
              className={`${inputBase} h-10 ${fieldErrors.lokasiKegiatan ? borderError : borderNormal}`}
            />
            {fieldErrors.lokasiKegiatan && (
              <p className="mt-1 text-xs font-medium text-red-700 dark:text-red-400">
                {fieldErrors.lokasiKegiatan}
              </p>
            )}
          </div>
        </div>

        {/* Disematkan */}
        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
          <input
            id="field-disematkan"
            name="disematkan"
            type="checkbox"
            checked={disematkan}
            onChange={(e) => setDisematkan(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
          />
          <label
            htmlFor="field-disematkan"
            className="text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Sematkan di bagian paling atas daftar pengumuman
          </label>
        </div>

        {/* Tombol Simpan */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {submitting
              ? "Menyimpan..."
              : mode === "create"
                ? "Simpan Pengumuman"
                : "Simpan Perubahan"}
          </button>

          <Link
            href="/admin/pengumuman"
            className="inline-flex h-11 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Batal
          </Link>
        </div>
      </form>
    </div>
  );
}
