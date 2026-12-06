"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  FileSearch,
  Loader2,
  Lock,
  Send,
} from "lucide-react";
import {
  BENTUK_SALINAN_OPTIONS,
  CARA_MEMPEROLEH_OPTIONS,
  CARA_PENGIRIMAN_OPTIONS,
  KATEGORI_PEMOHON_OPTIONS,
  validatePpidInput,
  type PpidFieldName,
  type PpidFormInput,
  type PpidValidationErrors,
} from "@/lib/ppid-validation";
import type { PublicPpidDetail } from "@/lib/ppid";

const INITIAL_FORM: PpidFormInput = {
  namaLengkap: "",
  kategoriPemohon: "",
  pekerjaan: "",
  email: "",
  telepon: "",
  alamatLengkap: "",
  nik: "",
  rincianInformasi: "",
  tujuanPenggunaan: "",
  caraMemperoleh: "",
  bentukSalinan: "",
  caraPengiriman: "",
};

const FIELD_LABELS: Record<PpidFieldName, string> = {
  namaLengkap: "Nama Lengkap",
  kategoriPemohon: "Kategori Pemohon",
  pekerjaan: "Pekerjaan",
  email: "Email",
  telepon: "Nomor HP / WhatsApp",
  alamatLengkap: "Alamat Lengkap",
  nik: "NIK (16 Digit)",
  rincianInformasi: "Rincian Informasi",
  tujuanPenggunaan: "Tujuan Penggunaan",
  caraMemperoleh: "Cara Memperoleh",
  bentukSalinan: "Bentuk Salinan",
  caraPengiriman: "Cara Pengiriman",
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

export function FormPpid() {
  const [form, setForm] = useState<PpidFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<PpidValidationErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<PublicPpidDetail | null>(null);
  const [copied, setCopied] = useState(false);

  const submittingRef = useRef(false);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  function updateField<K extends PpidFieldName>(field: K, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // Cegah pengiriman ganda bila tombol ditekan berkali-kali
    if (submittingRef.current || isSubmitting) return;

    setServerError(null);
    const clientCheck = validatePpidInput(form);
    if (!clientCheck.ok) {
      setErrors(clientCheck.errors);
      setTimeout(() => errorSummaryRef.current?.focus(), 0);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setErrors({});

    try {
      const response = await fetch("/api/ppid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const json = (await response.json()) as {
        data?: PublicPpidDetail;
        error?: string;
        errors?: PpidValidationErrors;
      };

      if (!response.ok || !json.data) {
        if (json.errors) {
          setErrors(json.errors);
        }
        setServerError(
          json.error || "Permohonan belum dapat dikirim. Periksa kembali isian formulir Anda."
        );
        setTimeout(() => errorSummaryRef.current?.focus(), 0);
        return;
      }

      setConfirmation(json.data);
      setForm(INITIAL_FORM);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setServerError(
        "Koneksi ke server terganggu. Pastikan server lokal berjalan lalu coba kirim kembali."
      );
      setTimeout(() => errorSummaryRef.current?.focus(), 0);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  async function handleCopyTiket() {
    if (!confirmation) return;
    try {
      await navigator.clipboard.writeText(confirmation.nomorTiket);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback bila clipboard API diblokir
      const input = document.createElement("input");
      input.value = confirmation.nomorTiket;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  if (confirmation) {
    return (
      <section
        aria-labelledby="konfirmasi-heading"
        className="rounded-2xl border border-emerald-300 bg-white p-5 shadow-xs sm:p-8 dark:border-emerald-800 dark:bg-slate-900"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="konfirmasi-heading"
              className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white"
            >
              Permohonan PPID Berhasil Dikirim
            </h2>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
              Simpan nomor tiket di bawah ini untuk memantau status permohonan Anda.
            </p>
          </div>
        </div>

        {/* Kartu Nomor Tiket + Tombol Salin */}
        <div className="mt-6 rounded-xl border border-teal-300 bg-teal-50 p-4 sm:p-5 dark:border-teal-800 dark:bg-teal-950/50">
          <p className="text-xs font-semibold tracking-wide text-teal-900 uppercase dark:text-teal-300">
            Nomor Tiket Permohonan Anda
          </p>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-2xl font-extrabold tracking-wider text-teal-950 sm:text-3xl dark:text-teal-100">
              {confirmation.nomorTiket}
            </p>
            <button
              type="button"
              onClick={handleCopyTiket}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Tersalin!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Salin Nomor Tiket
                </>
              )}
            </button>
          </div>
          <p aria-live="polite" className="sr-only">
            {copied ? `Nomor tiket ${confirmation.nomorTiket} berhasil disalin.` : ""}
          </p>
        </div>

        {/* Ringkasan Permohonan Tanpa Data Pribadi */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-950/60">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Ringkasan Permohonan (Tanpa Data Pribadi)
          </h3>
          <dl className="mt-3 space-y-3 text-sm">
            <div>
              <dt className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Tanggal Pengajuan
              </dt>
              <dd className="mt-0.5 text-slate-900 dark:text-slate-100">
                {formatTanggalWaktu(confirmation.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Rincian Informasi yang Dibutuhkan
              </dt>
              <dd className="mt-0.5 text-slate-900 dark:text-slate-100">
                {confirmation.rincianInformasi}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Tujuan Penggunaan
              </dt>
              <dd className="mt-0.5 text-slate-900 dark:text-slate-100">
                {confirmation.tujuanPenggunaan}
              </dd>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Cara Memperoleh
                </dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {confirmation.caraMemperoleh}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Bentuk Salinan
                </dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {confirmation.bentukSalinan}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Cara Pengiriman
                </dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {confirmation.caraPengiriman}
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/ppid/lacak?tiket=${encodeURIComponent(confirmation.nomorTiket)}`}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <FileSearch className="h-4 w-4" aria-hidden="true" />
            Lacak Status Tiket Ini
          </Link>
          <button
            type="button"
            onClick={() => setConfirmation(null)}
            className="inline-flex h-11 items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            Ajukan Permohonan Lain
          </button>
        </div>
      </section>
    );
  }

  const errorEntries = Object.entries(errors) as [PpidFieldName, string][];

  const inputBase =
    "mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 transition dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400";
  const inputNormal =
    "border-slate-300 focus:border-teal-600 dark:border-slate-700 dark:focus:border-teal-400";
  const inputError =
    "border-red-600 bg-red-50/40 dark:border-red-500 dark:bg-red-950/20";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900"
    >
      {(serverError || errorEntries.length > 0) && (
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
                {serverError || "Mohon periksa kembali isian formulir Anda:"}
              </p>
              {errorEntries.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs sm:text-sm">
                  {errorEntries.map(([field, msg]) => (
                    <li key={field}>
                      <a href={`#field-${field}`} className="underline hover:no-underline">
                        <strong>{FIELD_LABELS[field]}:</strong> {msg}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bagian 1: Identitas Pemohon */}
      <fieldset className="space-y-5">
        <legend className="text-base font-bold text-slate-900 dark:text-white">
          1. Identitas Pemohon (Data Contoh)
        </legend>
        <p className="text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
          Semua kolom wajib diisi. Data kontak hanya ditampilkan di halaman admin untuk keperluan
          simulasi tindak lanjut dan tidak pernah ditampilkan di halaman publik maupun pelacakan.
        </p>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="field-namaLengkap" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Nama Lengkap <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              id="field-namaLengkap"
              name="namaLengkap"
              type="text"
              autoComplete="name"
              required
              value={form.namaLengkap}
              onChange={(e) => updateField("namaLengkap", e.target.value)}
              aria-invalid={Boolean(errors.namaLengkap)}
              aria-describedby={errors.namaLengkap ? "err-namaLengkap" : undefined}
              placeholder="Contoh: Rina Kusuma"
              className={`${inputBase} ${errors.namaLengkap ? inputError : inputNormal}`}
            />
            {errors.namaLengkap && (
              <p id="err-namaLengkap" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                {errors.namaLengkap}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="field-kategoriPemohon" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Kategori Pemohon <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <select
              id="field-kategoriPemohon"
              name="kategoriPemohon"
              required
              value={form.kategoriPemohon}
              onChange={(e) => updateField("kategoriPemohon", e.target.value)}
              aria-invalid={Boolean(errors.kategoriPemohon)}
              aria-describedby={errors.kategoriPemohon ? "err-kategoriPemohon" : undefined}
              className={`${inputBase} ${errors.kategoriPemohon ? inputError : inputNormal}`}
            >
              <option value="">-- Pilih kategori pemohon --</option>
              {KATEGORI_PEMOHON_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {errors.kategoriPemohon && (
              <p id="err-kategoriPemohon" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                {errors.kategoriPemohon}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="field-pekerjaan" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Pekerjaan <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              id="field-pekerjaan"
              name="pekerjaan"
              type="text"
              required
              value={form.pekerjaan}
              onChange={(e) => updateField("pekerjaan", e.target.value)}
              aria-invalid={Boolean(errors.pekerjaan)}
              aria-describedby={errors.pekerjaan ? "err-pekerjaan" : undefined}
              placeholder="Contoh: Mahasiswa / Kader Posyandu"
              className={`${inputBase} ${errors.pekerjaan ? inputError : inputNormal}`}
            />
            {errors.pekerjaan && (
              <p id="err-pekerjaan" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                {errors.pekerjaan}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="field-email" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Email <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              id="field-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "err-email" : undefined}
              placeholder="Contoh: nama@contoh.id"
              className={`${inputBase} ${errors.email ? inputError : inputNormal}`}
            />
            {errors.email && (
              <p id="err-email" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="field-telepon" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Nomor HP atau WhatsApp <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              id="field-telepon"
              name="telepon"
              type="tel"
              autoComplete="tel"
              required
              value={form.telepon}
              onChange={(e) => updateField("telepon", e.target.value)}
              aria-invalid={Boolean(errors.telepon)}
              aria-describedby={errors.telepon ? "err-telepon" : undefined}
              placeholder="Contoh: 081234567890"
              className={`${inputBase} ${errors.telepon ? inputError : inputNormal}`}
            />
            {errors.telepon && (
              <p id="err-telepon" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                {errors.telepon}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="field-nik" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              NIK (16 Digit Angka) <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              id="field-nik"
              name="nik"
              type="text"
              inputMode="numeric"
              maxLength={16}
              required
              value={form.nik}
              onChange={(e) => updateField("nik", e.target.value)}
              aria-invalid={Boolean(errors.nik)}
              aria-describedby={errors.nik ? "note-nik err-nik" : "note-nik"}
              placeholder="Masukkan 16 digit angka contoh"
              className={`${inputBase} font-mono ${errors.nik ? inputError : inputNormal}`}
            />
            <p
              id="note-nik"
              className="mt-1.5 flex items-start gap-1.5 rounded-lg bg-slate-100 px-2.5 py-2 text-xs leading-relaxed text-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
            >
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              <span>
                <strong>Privasi NIK:</strong> NIK hanya diperiksa format 16 angkanya dan{" "}
                <strong>tidak disimpan</strong> di database, log, maupun respons server mana pun.
              </span>
            </p>
            {errors.nik && (
              <p id="err-nik" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                {errors.nik}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="field-alamatLengkap" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
            Alamat Lengkap <span className="text-red-600 dark:text-red-400">*</span>
          </label>
          <textarea
            id="field-alamatLengkap"
            name="alamatLengkap"
            rows={2}
            required
            value={form.alamatLengkap}
            onChange={(e) => updateField("alamatLengkap", e.target.value)}
            aria-invalid={Boolean(errors.alamatLengkap)}
            aria-describedby={errors.alamatLengkap ? "err-alamatLengkap" : undefined}
            placeholder="Contoh: Jl. Pandanaran No. 10, Kelurahan Mugassari, Kecamatan Semarang Selatan"
            className={`${inputBase} ${errors.alamatLengkap ? inputError : inputNormal}`}
          />
          {errors.alamatLengkap && (
            <p id="err-alamatLengkap" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
              {errors.alamatLengkap}
            </p>
          )}
        </div>
      </fieldset>

      <hr className="border-slate-200 dark:border-slate-800" />

      {/* Bagian 2: Rincian Informasi yang Dimohon */}
      <fieldset className="space-y-5">
        <legend className="text-base font-bold text-slate-900 dark:text-white">
          2. Rincian Informasi yang Dibutuhkan
        </legend>

        <div>
          <label htmlFor="field-rincianInformasi" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
            Rincian Informasi yang Dibutuhkan <span className="text-red-600 dark:text-red-400">*</span>
          </label>
          <textarea
            id="field-rincianInformasi"
            name="rincianInformasi"
            rows={3}
            required
            value={form.rincianInformasi}
            onChange={(e) => updateField("rincianInformasi", e.target.value)}
            aria-invalid={Boolean(errors.rincianInformasi)}
            aria-describedby={errors.rincianInformasi ? "err-rincianInformasi" : undefined}
            placeholder="Jelaskan dokumen, data, atau informasi yang ingin Anda peroleh..."
            className={`${inputBase} ${errors.rincianInformasi ? inputError : inputNormal}`}
          />
          {errors.rincianInformasi && (
            <p id="err-rincianInformasi" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
              {errors.rincianInformasi}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="field-tujuanPenggunaan" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
            Tujuan Penggunaan Informasi <span className="text-red-600 dark:text-red-400">*</span>
          </label>
          <textarea
            id="field-tujuanPenggunaan"
            name="tujuanPenggunaan"
            rows={2}
            required
            value={form.tujuanPenggunaan}
            onChange={(e) => updateField("tujuanPenggunaan", e.target.value)}
            aria-invalid={Boolean(errors.tujuanPenggunaan)}
            aria-describedby={errors.tujuanPenggunaan ? "err-tujuanPenggunaan" : undefined}
            placeholder="Contoh: Bahan penelitian tugas akhir atau sosialisasi kader kelurahan"
            className={`${inputBase} ${errors.tujuanPenggunaan ? inputError : inputNormal}`}
          />
          {errors.tujuanPenggunaan && (
            <p id="err-tujuanPenggunaan" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
              {errors.tujuanPenggunaan}
            </p>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="field-caraMemperoleh" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Cara Memperoleh <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <select
              id="field-caraMemperoleh"
              name="caraMemperoleh"
              required
              value={form.caraMemperoleh}
              onChange={(e) => updateField("caraMemperoleh", e.target.value)}
              aria-invalid={Boolean(errors.caraMemperoleh)}
              aria-describedby={errors.caraMemperoleh ? "err-caraMemperoleh" : undefined}
              className={`${inputBase} ${errors.caraMemperoleh ? inputError : inputNormal}`}
            >
              <option value="">-- Pilih cara --</option>
              {CARA_MEMPEROLEH_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {errors.caraMemperoleh && (
              <p id="err-caraMemperoleh" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                {errors.caraMemperoleh}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="field-bentukSalinan" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Bentuk Salinan <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <select
              id="field-bentukSalinan"
              name="bentukSalinan"
              required
              value={form.bentukSalinan}
              onChange={(e) => updateField("bentukSalinan", e.target.value)}
              aria-invalid={Boolean(errors.bentukSalinan)}
              aria-describedby={errors.bentukSalinan ? "err-bentukSalinan" : undefined}
              className={`${inputBase} ${errors.bentukSalinan ? inputError : inputNormal}`}
            >
              <option value="">-- Pilih bentuk --</option>
              {BENTUK_SALINAN_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {errors.bentukSalinan && (
              <p id="err-bentukSalinan" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                {errors.bentukSalinan}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="field-caraPengiriman" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Cara Pengiriman <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <select
              id="field-caraPengiriman"
              name="caraPengiriman"
              required
              value={form.caraPengiriman}
              onChange={(e) => updateField("caraPengiriman", e.target.value)}
              aria-invalid={Boolean(errors.caraPengiriman)}
              aria-describedby={errors.caraPengiriman ? "err-caraPengiriman" : undefined}
              className={`${inputBase} ${errors.caraPengiriman ? inputError : inputNormal}`}
            >
              <option value="">-- Pilih pengiriman --</option>
              {CARA_PENGIRIMAN_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {errors.caraPengiriman && (
              <p id="err-caraPengiriman" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                {errors.caraPengiriman}
              </p>
            )}
          </div>
        </div>
      </fieldset>

      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Kolom bertanda <span className="font-bold text-red-600 dark:text-red-400">*</span> wajib diisi.
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-teal-700 px-6 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Mengirim Permohonan...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              Kirim Permohonan PPID
            </>
          )}
        </button>
      </div>
    </form>
  );
}
