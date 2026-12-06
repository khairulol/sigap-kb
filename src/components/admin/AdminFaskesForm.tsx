"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Save,
  XCircle,
} from "lucide-react";
import { KECAMATAN_SEMARANG } from "@/lib/constants";
import { deriveLayananStatus, LAYANAN_FASKES_LIST } from "@/lib/faskes-utils";
import {
  JENIS_FASKES_OPTIONS,
  KEPEMILIKAN_OPTIONS,
  PERLENGKAPAN_BAKU,
  validateFaskesFormInput,
  type FaskesValidationErrors,
} from "@/lib/faskes-validation";
import { getDisplayJenisLabel } from "@/components/faskes/faskes-markers";
import type { AdminFaskesDetail, RiwayatFaskesAksi } from "@/lib/admin-faskes";

const AdminLocationPicker = dynamic(
  () => import("./AdminLocationPicker").then((mod) => mod.AdminLocationPicker),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[280px] w-full items-center justify-center rounded-xl border border-slate-300 bg-slate-100 text-xs text-slate-600 sm:h-[320px] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
        Memuat peta pemilihan lokasi...
      </div>
    ),
  }
);

interface AdminFaskesFormProps {
  mode: "tambah" | "ubah";
  initialData?: AdminFaskesDetail;
}

const AKSI_LABEL: Record<RiwayatFaskesAksi, string> = {
  tambah: "Ditambahkan",
  ubah: "Diubah",
  nonaktifkan: "Dinonaktifkan",
  aktifkan: "Diaktifkan Kembali",
};

function formatTanggalWaktu(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function AdminFaskesForm({ mode, initialData }: AdminFaskesFormProps) {
  const router = useRouter();

  const [nama, setNama] = useState(initialData?.nama ?? "");
  const [alamat, setAlamat] = useState(initialData?.alamat ?? "");
  const [kelurahan, setKelurahan] = useState(initialData?.kelurahan ?? "");
  const [kecamatan, setKecamatan] = useState(initialData?.kecamatan ?? "");
  const [jenis, setJenis] = useState(initialData?.jenis ?? "");
  const [kepemilikan, setKepemilikan] = useState(initialData?.kepemilikan ?? "");
  const [latStr, setLatStr] = useState(
    initialData ? String(initialData.lat) : "-6.9904"
  );
  const [lngStr, setLngStr] = useState(
    initialData ? String(initialData.lng) : "110.4229"
  );

  const [alatCounts, setAlatCounts] = useState<string[]>(() =>
    PERLENGKAPAN_BAKU.map((baku) => {
      const found = initialData?.perlengkapan.find((p) => p.alat === baku.alat);
      return String(found?.jumlah ?? 0);
    })
  );

  const [errors, setErrors] = useState<FaskesValidationErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [riwayat, setRiwayat] = useState(initialData?.riwayat ?? []);
  const [saving, setSaving] = useState(false);

  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const parsedLat = useMemo(() => {
    const n = Number(latStr.trim().replace(",", "."));
    return latStr.trim() !== "" && Number.isFinite(n) ? n : null;
  }, [latStr]);

  const parsedLng = useMemo(() => {
    const n = Number(lngStr.trim().replace(",", "."));
    return lngStr.trim() !== "" && Number.isFinite(n) ? n : null;
  }, [lngStr]);

  // Pratinjau otomatis 4 label layanan berdasarkan 14 input jumlah alat
  const previewLayanan = useMemo(() => {
    const list = PERLENGKAPAN_BAKU.map((baku, idx) => ({
      alat: baku.alat,
      jumlah: Number.parseInt(alatCounts[idx] ?? "0", 10) || 0,
    }));
    return deriveLayananStatus(list);
  }, [alatCounts]);

  function clearFieldError(key: string) {
    if (!errors[key]) return;
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }

  function handleMapCoordsChange(nextLat: number, nextLng: number) {
    setLatStr(String(nextLat));
    setLngStr(String(nextLng));
    clearFieldError("lat");
    clearFieldError("lng");
  }

  function handleAlatChange(index: number, value: string) {
    setAlatCounts((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
    clearFieldError(`alat_${index}`);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;

    setServerError(null);
    setSavedBanner(null);

    const payload = {
      nama,
      alamat,
      kelurahan,
      kecamatan,
      jenis,
      kepemilikan,
      lat: latStr,
      lng: lngStr,
      perlengkapan: PERLENGKAPAN_BAKU.map((baku, idx) => ({
        alat: baku.alat,
        jumlah: alatCounts[idx] ?? "",
      })),
    };

    const clientCheck = validateFaskesFormInput(payload);
    if (!clientCheck.ok) {
      setErrors(clientCheck.errors);
      setTimeout(() => errorSummaryRef.current?.focus(), 0);
      return;
    }

    setErrors({});
    setSaving(true);

    try {
      const url =
        mode === "tambah"
          ? "/api/admin/faskes"
          : `/api/admin/faskes/${initialData?.id}`;
      const method = mode === "tambah" ? "POST" : "PATCH";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = (await response.json()) as {
        data?: AdminFaskesDetail;
        error?: string;
        errors?: FaskesValidationErrors;
      };

      if (!response.ok || !json.data) {
        if (json.errors) setErrors(json.errors);
        setServerError(json.error || "Gagal menyimpan data faskes.");
        setTimeout(() => errorSummaryRef.current?.focus(), 0);
        return;
      }

      if (mode === "tambah") {
        router.push("/admin/faskes");
        router.refresh();
        return;
      }

      setRiwayat(json.data.riwayat);
      setSavedBanner("Perubahan data faskes berhasil disimpan dan langsung aktif di peta publik.");
      router.refresh();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setServerError("Koneksi ke server terganggu. Coba simpan kembali.");
      setTimeout(() => errorSummaryRef.current?.focus(), 0);
    } finally {
      setSaving(false);
    }
  }

  const inputBase =
    "mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 transition dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400";
  const inputNormal =
    "border-slate-300 focus:border-teal-600 dark:border-slate-700 dark:focus:border-teal-400";
  const inputError = "border-red-600 bg-red-50/40 dark:border-red-500 dark:bg-red-950/20";

  const errorList = Object.entries(errors);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/faskes"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Daftar Faskes
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {mode === "tambah" ? "Tambah Faskes KB Baru" : `Ubah Faskes: ${initialData?.nama}`}
          </h1>
        </div>
      </div>

      {savedBanner && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-100"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          <p className="font-semibold">{savedBanner}</p>
        </div>
      )}

      {(serverError || errorList.length > 0) && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-950 dark:border-red-800 dark:bg-red-950/50 dark:text-red-100"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700 dark:text-red-400" aria-hidden="true" />
            <div>
              <p className="font-bold">
                {serverError || "Mohon periksa kembali kolom yang masih salah:"}
              </p>
              {errorList.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs sm:text-sm">
                  {errorList.map(([key, msg]) => (
                    <li key={key}>{msg}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Bagian 1: Identitas & Lokasi Faskes */}
        <fieldset className="space-y-5">
          <legend className="text-base font-bold text-slate-900 dark:text-white">
            1. Data Umum Fasilitas Kesehatan
          </legend>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="f-nama" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Nama Faskes <span className="text-red-600 dark:text-red-400">*</span>
              </label>
              <input
                id="f-nama"
                type="text"
                value={nama}
                onChange={(e) => {
                  setNama(e.target.value);
                  clearFieldError("nama");
                }}
                aria-invalid={Boolean(errors.nama)}
                placeholder="Contoh: Klinik Pratama Sehat Sejahtera"
                className={`${inputBase} ${errors.nama ? inputError : inputNormal}`}
              />
              {errors.nama && (
                <p className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                  {errors.nama}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="f-alamat" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Alamat Lengkap <span className="text-red-600 dark:text-red-400">*</span>
              </label>
              <input
                id="f-alamat"
                type="text"
                value={alamat}
                onChange={(e) => {
                  setAlamat(e.target.value);
                  clearFieldError("alamat");
                }}
                aria-invalid={Boolean(errors.alamat)}
                placeholder="Contoh: Jl. Pandanaran No. 24"
                className={`${inputBase} ${errors.alamat ? inputError : inputNormal}`}
              />
              {errors.alamat && (
                <p className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                  {errors.alamat}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="f-kelurahan" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Kelurahan <span className="text-red-600 dark:text-red-400">*</span>
              </label>
              <input
                id="f-kelurahan"
                type="text"
                value={kelurahan}
                onChange={(e) => {
                  setKelurahan(e.target.value);
                  clearFieldError("kelurahan");
                }}
                aria-invalid={Boolean(errors.kelurahan)}
                placeholder="Contoh: Pekunden"
                className={`${inputBase} ${errors.kelurahan ? inputError : inputNormal}`}
              />
              {errors.kelurahan && (
                <p className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                  {errors.kelurahan}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="f-kecamatan" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Kecamatan <span className="text-red-600 dark:text-red-400">*</span>
              </label>
              <select
                id="f-kecamatan"
                value={kecamatan}
                onChange={(e) => {
                  setKecamatan(e.target.value);
                  clearFieldError("kecamatan");
                }}
                aria-invalid={Boolean(errors.kecamatan)}
                className={`${inputBase} ${errors.kecamatan ? inputError : inputNormal}`}
              >
                <option value="">-- Pilih Kecamatan --</option>
                {KECAMATAN_SEMARANG.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
              {errors.kecamatan && (
                <p className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                  {errors.kecamatan}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="f-jenis" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Jenis Faskes <span className="text-red-600 dark:text-red-400">*</span>
              </label>
              <select
                id="f-jenis"
                value={jenis}
                onChange={(e) => {
                  setJenis(e.target.value);
                  clearFieldError("jenis");
                }}
                aria-invalid={Boolean(errors.jenis)}
                className={`${inputBase} ${errors.jenis ? inputError : inputNormal}`}
              >
                <option value="">-- Pilih Jenis Faskes --</option>
                {JENIS_FASKES_OPTIONS.map((j) => (
                  <option key={j} value={j}>
                    {getDisplayJenisLabel(j)}
                  </option>
                ))}
              </select>
              {errors.jenis && (
                <p className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                  {errors.jenis}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="f-kepemilikan" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Kepemilikan <span className="text-red-600 dark:text-red-400">*</span>
              </label>
              <select
                id="f-kepemilikan"
                value={kepemilikan}
                onChange={(e) => {
                  setKepemilikan(e.target.value);
                  clearFieldError("kepemilikan");
                }}
                aria-invalid={Boolean(errors.kepemilikan)}
                className={`${inputBase} ${errors.kepemilikan ? inputError : inputNormal}`}
              >
                <option value="">-- Pilih Kepemilikan --</option>
                {KEPEMILIKAN_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              {errors.kepemilikan && (
                <p className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                  {errors.kepemilikan}
                </p>
              )}
            </div>
          </div>
        </fieldset>

        <hr className="border-slate-200 dark:border-slate-800" />

        {/* Bagian 2: Titik Lokasi (Peta Mini + Input Angka Keyboard) */}
        <fieldset className="space-y-4">
          <legend className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <MapPin className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            2. Titik Koordinat Lokasi (Wilayah Kota Semarang)
          </legend>
          <p className="text-xs text-slate-600 sm:text-sm dark:text-slate-400">
            Klik langsung pada peta atau seret penanda untuk mengatur koordinat. Anda juga bisa
            mengetik angka Latitude dan Longitude secara manual — penanda peta akan ikut bergeser.
          </p>

          <AdminLocationPicker
            lat={parsedLat}
            lng={parsedLng}
            onChangeCoords={handleMapCoordsChange}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="f-lat" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Latitude <span className="text-red-600 dark:text-red-400">*</span>
              </label>
              <input
                id="f-lat"
                type="text"
                inputMode="decimal"
                value={latStr}
                onChange={(e) => {
                  setLatStr(e.target.value);
                  clearFieldError("lat");
                }}
                aria-invalid={Boolean(errors.lat)}
                placeholder="-6.9904"
                className={`${inputBase} font-mono ${errors.lat ? inputError : inputNormal}`}
              />
              {errors.lat && (
                <p className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                  {errors.lat}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="f-lng" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Longitude <span className="text-red-600 dark:text-red-400">*</span>
              </label>
              <input
                id="f-lng"
                type="text"
                inputMode="decimal"
                value={lngStr}
                onChange={(e) => {
                  setLngStr(e.target.value);
                  clearFieldError("lng");
                }}
                aria-invalid={Boolean(errors.lng)}
                placeholder="110.4229"
                className={`${inputBase} font-mono ${errors.lng ? inputError : inputNormal}`}
              />
              {errors.lng && (
                <p className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                  {errors.lng}
                </p>
              )}
            </div>
          </div>
        </fieldset>

        <hr className="border-slate-200 dark:border-slate-800" />

        {/* Bagian 3: 14 Perlengkapan + Pratinjau Otomatis Label Layanan */}
        <fieldset className="space-y-4">
          <legend className="text-base font-bold text-slate-900 dark:text-white">
            3. Jumlah 14 Perlengkapan KB &amp; Pratinjau Layanan
          </legend>

          {/* Pratinjau Otomatis 4 Label Layanan */}
          <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4 dark:border-teal-900 dark:bg-teal-950/30">
            <p className="text-xs font-bold tracking-wide text-teal-900 uppercase dark:text-teal-300">
              Pratinjau Label Layanan (otomatis dari alat dengan jumlah &gt; 0)
            </p>
            <ul className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {LAYANAN_FASKES_LIST.map((srv) => {
                const aktif = previewLayanan[srv.id];
                return (
                  <li
                    key={srv.id}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-semibold ${
                      aktif
                        ? "border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                        : "border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      {aktif ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-4 w-4 text-slate-400" aria-hidden="true" />
                      )}
                      {srv.label}
                    </span>
                    <span>{aktif ? "Aktif" : "Tidak"}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {PERLENGKAPAN_BAKU.map((baku, idx) => {
              const errKey = `alat_${idx}`;
              const hasErr = Boolean(errors[errKey]);
              return (
                <div
                  key={baku.alat}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-950/50"
                >
                  <label
                    htmlFor={`f-alat-${idx}`}
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    {idx + 1}. {baku.alat}
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      id={`f-alat-${idx}`}
                      type="number"
                      min={0}
                      step={1}
                      inputMode="numeric"
                      value={alatCounts[idx]}
                      onChange={(e) => handleAlatChange(idx, e.target.value)}
                      aria-invalid={hasErr}
                      className={`h-10 w-28 rounded-lg border bg-white px-3 text-sm font-semibold text-slate-900 dark:bg-slate-900 dark:text-slate-100 ${
                        hasErr ? inputError : inputNormal
                      }`}
                    />
                    <span className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {baku.satuan}
                    </span>
                  </div>
                  {hasErr && (
                    <p className="mt-1 text-xs font-medium text-red-700 dark:text-red-400">
                      {errors[errKey]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>

        {/* Tombol Simpan */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <Link
            href="/admin/faskes"
            className="inline-flex h-11 items-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-teal-700 px-6 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Menyimpan...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" aria-hidden="true" />
                {mode === "tambah" ? "Simpan Faskes Baru" : "Simpan Perubahan"}
              </>
            )}
          </button>
        </div>
      </form>

      {/* Riwayat Perubahan (tampil di halaman Ubah) */}
      {mode === "ubah" && (
        <section
          aria-labelledby="riwayat-faskes-heading"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2
            id="riwayat-faskes-heading"
            className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white"
          >
            <Clock className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            Riwayat Perubahan Faskes ({riwayat.length})
          </h2>

          {riwayat.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
              Belum ada perubahan yang tercatat untuk faskes ini (data awal dari impor Excel).
            </p>
          ) : (
            <ol className="mt-3 space-y-2.5">
              {riwayat.map((r) => (
                <li
                  key={r.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs sm:text-sm dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-900 dark:bg-teal-950 dark:text-teal-200">
                      {AKSI_LABEL[r.aksi]}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {formatTanggalWaktu(r.waktu)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-slate-800 dark:text-slate-200">{r.ringkasan}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}
    </div>
  );
}
