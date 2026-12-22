"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileSearch,
  FileText,
  Loader2,
  Lock,
  Send,
  UserCheck,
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

const STEP_1_FIELDS: readonly PpidFieldName[] = [
  "namaLengkap",
  "kategoriPemohon",
  "pekerjaan",
  "email",
  "telepon",
  "nik",
  "alamatLengkap",
];

const STEP_2_FIELDS: readonly PpidFieldName[] = [
  "rincianInformasi",
  "tujuanPenggunaan",
  "caraMemperoleh",
  "bentukSalinan",
  "caraPengiriman",
];

const FORM_STEPS = [
  {
    step: 1 as const,
    title: "Informasi Pemohon",
    subtitle: "Identitas & kontak pemohon",
    icon: UserCheck,
  },
  {
    step: 2 as const,
    title: "Informasi Diminta",
    subtitle: "Rincian data & cara pengiriman",
    icon: FileText,
  },
  {
    step: 3 as const,
    title: "Tinjau & Kirim",
    subtitle: "Periksa ulang sebelum dikirim",
    icon: ClipboardCheck,
  },
];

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

function maskNik(nik: string): string {
  const cleaned = nik.replace(/\s+/g, "");
  if (cleaned.length < 4) return "••••••••••••••••";
  return `•••• •••• •••• ${cleaned.slice(-4)}`;
}

export function FormPpid() {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<PpidFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<PpidValidationErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<PublicPpidDetail | null>(null);
  const [copied, setCopied] = useState(false);

  const submittingRef = useRef(false);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const filledStep1Count = STEP_1_FIELDS.filter((f) => form[f].trim().length > 0).length;
  const filledStep2Count = STEP_2_FIELDS.filter((f) => form[f].trim().length > 0).length;
  const totalFields = STEP_1_FIELDS.length + STEP_2_FIELDS.length;
  const totalFilled = filledStep1Count + filledStep2Count;
  const progressPercent = Math.round((totalFilled / totalFields) * 100);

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

  function validateStepFields(fields: readonly PpidFieldName[]): boolean {
    const check = validatePpidInput(form);
    if (check.ok) {
      setErrors({});
      return true;
    }

    const stepErrors: PpidValidationErrors = {};
    for (const field of fields) {
      if (check.errors[field]) {
        stepErrors[field] = check.errors[field];
      }
    }

    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      setTimeout(() => errorSummaryRef.current?.focus(), 0);
      return false;
    }

    setErrors({});
    return true;
  }

  function handleNextFromStep1() {
    setServerError(null);
    if (validateStepFields(STEP_1_FIELDS)) {
      setCurrentStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleNextFromStep2() {
    setServerError(null);
    if (validateStepFields(STEP_2_FIELDS)) {
      setCurrentStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleStepJump(target: 1 | 2 | 3) {
    setServerError(null);
    if (target <= currentStep) {
      setErrors({});
      setCurrentStep(target);
      return;
    }
    if (target === 2) {
      handleNextFromStep1();
      return;
    }
    if (target === 3) {
      if (validateStepFields(STEP_1_FIELDS)) {
        if (validateStepFields(STEP_2_FIELDS)) {
          setCurrentStep(3);
        } else {
          setCurrentStep(2);
        }
      } else {
        setCurrentStep(1);
      }
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (currentStep === 1) {
      handleNextFromStep1();
      return;
    }
    if (currentStep === 2) {
      handleNextFromStep2();
      return;
    }

    // Cegah pengiriman ganda bila tombol ditekan berkali-kali
    if (submittingRef.current || isSubmitting) return;

    setServerError(null);
    const clientCheck = validatePpidInput(form);
    if (!clientCheck.ok) {
      setErrors(clientCheck.errors);
      const hasStep1Err = STEP_1_FIELDS.some((f) => Boolean(clientCheck.errors[f]));
      setCurrentStep(hasStep1Err ? 1 : 2);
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
          const hasStep1Err = STEP_1_FIELDS.some((f) => Boolean(json.errors?.[f]));
          const hasStep2Err = STEP_2_FIELDS.some((f) => Boolean(json.errors?.[f]));
          if (hasStep1Err) setCurrentStep(1);
          else if (hasStep2Err) setCurrentStep(2);
        }
        setServerError(
          json.error || "Permohonan belum dapat dikirim. Periksa kembali isian formulir Anda."
        );
        setTimeout(() => errorSummaryRef.current?.focus(), 0);
        return;
      }

      setConfirmation(json.data);
      setForm(INITIAL_FORM);
      setCurrentStep(1);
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
        className="sigap-card border-sigap-teal/35 p-5 sm:p-8 dark:border-teal-800"
      >
        <div className="flex items-start gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sigap-mint text-sigap-teal dark:bg-teal-950 dark:text-teal-300">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <span className="inline-flex rounded-full bg-sigap-mint px-2.5 py-0.5 text-xs font-bold text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
              Terkirim
            </span>
            <h2
              id="konfirmasi-heading"
              className="mt-1.5 text-xl font-extrabold text-sigap-navy sm:text-2xl dark:text-white"
            >
              Permohonan PPID Berhasil Dikirim
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Simpan nomor tiket di bawah ini untuk memantau status permohonan Anda.
            </p>
          </div>
        </div>

        {/* Kartu Nomor Tiket + Tombol Salin */}
        <div className="mt-6 rounded-2xl border border-sigap-teal/25 bg-sigap-mint/65 p-4 sm:p-5 dark:border-teal-800 dark:bg-teal-950/50">
          <p className="text-xs font-bold tracking-wide text-sigap-teal uppercase dark:text-teal-300">
            Nomor Tiket Permohonan Anda
          </p>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-2xl font-extrabold tracking-wider text-sigap-navy sm:text-3xl dark:text-teal-100">
              {confirmation.nomorTiket}
            </p>
            <button
              type="button"
              onClick={handleCopyTiket}
              className="sigap-btn-primary h-11 px-4 text-sm"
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
        <div className="mt-6 rounded-2xl border border-slate-200 bg-sigap-bg p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-950/60">
          <h3 className="text-sm font-bold text-sigap-navy dark:text-white">
            Ringkasan Permohonan (Tanpa Data Pribadi)
          </h3>
          <dl className="mt-3 space-y-3 text-sm">
            <div>
              <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Tanggal Pengajuan
              </dt>
              <dd className="mt-0.5 text-sigap-navy dark:text-slate-100">
                {formatTanggalWaktu(confirmation.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Rincian Informasi yang Dibutuhkan
              </dt>
              <dd className="mt-0.5 text-sigap-navy dark:text-slate-100">
                {confirmation.rincianInformasi}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Tujuan Penggunaan
              </dt>
              <dd className="mt-0.5 text-sigap-navy dark:text-slate-100">
                {confirmation.tujuanPenggunaan}
              </dd>
            </div>
            <div className="grid gap-3 pt-1 sm:grid-cols-3">
              <div className="rounded-xl bg-white p-3 dark:bg-[#111C26]">
                <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Cara Memperoleh
                </dt>
                <dd className="mt-0.5 font-semibold text-sigap-navy dark:text-slate-100">
                  {confirmation.caraMemperoleh}
                </dd>
              </div>
              <div className="rounded-xl bg-white p-3 dark:bg-[#111C26]">
                <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Bentuk Salinan
                </dt>
                <dd className="mt-0.5 font-semibold text-sigap-navy dark:text-slate-100">
                  {confirmation.bentukSalinan}
                </dd>
              </div>
              <div className="rounded-xl bg-white p-3 dark:bg-[#111C26]">
                <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Cara Pengiriman
                </dt>
                <dd className="mt-0.5 font-semibold text-sigap-navy dark:text-slate-100">
                  {confirmation.caraPengiriman}
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/ppid/lacak?tiket=${encodeURIComponent(confirmation.nomorTiket)}`}
            className="sigap-btn-primary h-11 px-5 text-sm"
          >
            <FileSearch className="h-4 w-4" aria-hidden="true" />
            Lacak Status Tiket Ini
          </Link>
          <button
            type="button"
            onClick={() => setConfirmation(null)}
            className="sigap-btn-secondary h-11 px-5 text-sm"
          >
            Ajukan Permohonan Lain
          </button>
        </div>
      </section>
    );
  }

  const errorEntries = Object.entries(errors) as [PpidFieldName, string][];

  const inputBase =
    "mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-sigap-navy placeholder:text-slate-400 transition dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500";
  const inputNormal =
    "border-slate-300/90 focus:border-sigap-teal dark:border-slate-700 dark:focus:border-teal-400";
  const inputError =
    "border-red-600 bg-red-50/40 dark:border-red-500 dark:bg-red-950/20";

  return (
    <div className="space-y-5">
      {/* Indikator Tahapan & Progres Pengisian */}
      <div className="sigap-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-sigap-navy dark:text-white">
            Tahap {currentStep} dari 3 ·{" "}
            <span className="text-sigap-teal dark:text-teal-400">
              {FORM_STEPS[currentStep - 1].title}
            </span>
          </span>
          <span className="font-semibold text-slate-600 tabular-nums dark:text-slate-400">
            Kelengkapan isian: <strong className="text-sigap-navy dark:text-white">{progressPercent}%</strong> ({totalFilled}/{totalFields})
          </span>
        </div>

        {/* Bilah Progres */}
        <div
          role="progressbar"
          aria-label="Progres pengisian formulir PPID"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/85 dark:bg-slate-800"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-sigap-teal to-[#12A696] transition-all duration-300 dark:from-teal-500 dark:to-teal-300"
            style={{ width: `${Math.max(8, progressPercent)}%` }}
          />
        </div>

        {/* Stepper 3 Tahap */}
        <ol
          aria-label="Tahapan pengisian formulir PPID"
          className="mt-4 grid gap-2.5 sm:grid-cols-3"
        >
          {FORM_STEPS.map((item) => {
            const Icon = item.icon;
            const isActive = currentStep === item.step;
            const isCompleted =
              (item.step === 1 && currentStep > 1 && filledStep1Count === STEP_1_FIELDS.length) ||
              (item.step === 2 && currentStep > 2 && filledStep2Count === STEP_2_FIELDS.length);

            return (
              <li key={item.step}>
                <button
                  type="button"
                  onClick={() => handleStepJump(item.step)}
                  aria-current={isActive ? "step" : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                    isActive
                      ? "border-sigap-teal bg-sigap-mint/60 shadow-2xs dark:border-teal-500 dark:bg-teal-950/60"
                      : isCompleted
                        ? "border-emerald-200 bg-emerald-50/50 hover:border-sigap-teal/50 dark:border-emerald-900 dark:bg-emerald-950/30"
                        : "border-slate-200/90 bg-sigap-bg/60 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                      isActive
                        ? "bg-sigap-teal text-white dark:bg-teal-500 dark:text-slate-950"
                        : isCompleted
                          ? "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950"
                          : "bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-bold text-sigap-navy dark:text-white">
                      {item.step}. {item.title}
                    </span>
                    <span className="block truncate text-[11px] text-slate-600 dark:text-slate-400">
                      {item.subtitle}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Formulir Utama */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="sigap-card space-y-6 p-5 sm:p-8"
      >
        {(serverError || errorEntries.length > 0) && (
          <div
            ref={errorSummaryRef}
            tabIndex={-1}
            role="alert"
            className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-950 dark:border-red-800 dark:bg-red-950/50 dark:text-red-100"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-red-700 dark:text-red-400"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold">
                  {serverError || "Mohon periksa kembali isian pada tahap ini:"}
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

        {/* TAHAP 1: Informasi Pemohon */}
        {currentStep === 1 && (
          <fieldset className="space-y-5">
            <div className="flex items-start gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sigap-mint text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
                <UserCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <legend className="text-base font-extrabold text-sigap-navy sm:text-lg dark:text-white">
                  Tahap 1: Informasi Pemohon
                </legend>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                  Data kontak hanya digunakan petugas admin untuk tindak lanjut dan tidak pernah
                  ditampilkan pada halaman pelacakan publik.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="field-namaLengkap"
                  className="block text-sm font-semibold text-sigap-navy dark:text-slate-200"
                >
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
                <label
                  htmlFor="field-kategoriPemohon"
                  className="block text-sm font-semibold text-sigap-navy dark:text-slate-200"
                >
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
                <label
                  htmlFor="field-pekerjaan"
                  className="block text-sm font-semibold text-sigap-navy dark:text-slate-200"
                >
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
                <label
                  htmlFor="field-email"
                  className="block text-sm font-semibold text-sigap-navy dark:text-slate-200"
                >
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
                <label
                  htmlFor="field-telepon"
                  className="block text-sm font-semibold text-sigap-navy dark:text-slate-200"
                >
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
                <label
                  htmlFor="field-nik"
                  className="block text-sm font-semibold text-sigap-navy dark:text-slate-200"
                >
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
                  placeholder="Masukkan 16 digit NIK"
                  className={`${inputBase} font-mono ${errors.nik ? inputError : inputNormal}`}
                />
                <p
                  id="note-nik"
                  className="mt-2 flex items-start gap-1.5 rounded-xl bg-sigap-blue/75 px-3 py-2 text-xs leading-relaxed text-sigap-navy dark:bg-slate-800/80 dark:text-slate-300"
                >
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
                  <span>
                    <strong>Privasi NIK:</strong> NIK hanya diperiksa format 16 angkanya dan{" "}
                    <strong>tidak disimpan</strong> di database, log, maupun respons server.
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
              <label
                htmlFor="field-alamatLengkap"
                className="block text-sm font-semibold text-sigap-navy dark:text-slate-200"
              >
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
        )}

        {/* TAHAP 2: Rincian Informasi yang Dimohon */}
        {currentStep === 2 && (
          <fieldset className="space-y-5">
            <div className="flex items-start gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sigap-blue text-sigap-navy dark:bg-sky-950/70 dark:text-sky-300">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <legend className="text-base font-extrabold text-sigap-navy sm:text-lg dark:text-white">
                  Tahap 2: Informasi yang Diminta
                </legend>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                  Jelaskan rincian dokumen atau data yang dibutuhkan beserta bentuk salinan dan cara
                  pengirimannya.
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="field-rincianInformasi"
                className="block text-sm font-semibold text-sigap-navy dark:text-slate-200"
              >
                Rincian Informasi yang Dibutuhkan{" "}
                <span className="text-red-600 dark:text-red-400">*</span>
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
              <label
                htmlFor="field-tujuanPenggunaan"
                className="block text-sm font-semibold text-sigap-navy dark:text-slate-200"
              >
                Tujuan Penggunaan Informasi{" "}
                <span className="text-red-600 dark:text-red-400">*</span>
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
                <label
                  htmlFor="field-caraMemperoleh"
                  className="block text-sm font-semibold text-sigap-navy dark:text-slate-200"
                >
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
                <label
                  htmlFor="field-bentukSalinan"
                  className="block text-sm font-semibold text-sigap-navy dark:text-slate-200"
                >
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
                <label
                  htmlFor="field-caraPengiriman"
                  className="block text-sm font-semibold text-sigap-navy dark:text-slate-200"
                >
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
        )}

        {/* TAHAP 3: Tinjau & Kirim */}
        {currentStep === 3 && (
          <div className="space-y-5">
            <div className="flex items-start gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sigap-mint text-sigap-teal dark:bg-teal-950/70 dark:text-teal-300">
                <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-sigap-navy sm:text-lg dark:text-white">
                  Tahap 3: Tinjau &amp; Kirim Permohonan
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                  Periksa kembali ringkasan data pemohon dan informasi yang diminta sebelum
                  mengirimkan permohonan.
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200/90 bg-sigap-bg/75 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold tracking-wide text-sigap-teal uppercase dark:text-teal-400">
                    1. Informasi Pemohon
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="text-xs font-semibold text-sigap-teal hover:underline dark:text-teal-400"
                  >
                    Ubah
                  </button>
                </div>
                <dl className="mt-3 space-y-2 text-xs sm:text-sm">
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Nama Lengkap</dt>
                    <dd className="font-semibold text-sigap-navy dark:text-white">{form.namaLengkap}</dd>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Kategori</dt>
                      <dd className="font-medium text-sigap-navy dark:text-slate-200">{form.kategoriPemohon}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Pekerjaan</dt>
                      <dd className="font-medium text-sigap-navy dark:text-slate-200">{form.pekerjaan}</dd>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Email</dt>
                      <dd className="truncate font-medium text-sigap-navy dark:text-slate-200">{form.email}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">HP / WhatsApp</dt>
                      <dd className="font-medium text-sigap-navy dark:text-slate-200">{form.telepon}</dd>
                    </div>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">NIK (hanya verifikasi format)</dt>
                    <dd className="font-mono font-medium text-sigap-navy dark:text-slate-200">
                      {maskNik(form.nik)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Alamat Lengkap</dt>
                    <dd className="text-sigap-navy dark:text-slate-200">{form.alamatLengkap}</dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-2xl border border-slate-200/90 bg-sigap-blue/50 p-4 dark:border-slate-800 dark:bg-sky-950/20">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold tracking-wide text-sigap-navy uppercase dark:text-sky-300">
                    2. Informasi yang Diminta
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="text-xs font-semibold text-sigap-teal hover:underline dark:text-teal-400"
                  >
                    Ubah
                  </button>
                </div>
                <dl className="mt-3 space-y-2 text-xs sm:text-sm">
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Rincian Informasi</dt>
                    <dd className="font-medium text-sigap-navy dark:text-white">{form.rincianInformasi}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Tujuan Penggunaan</dt>
                    <dd className="text-sigap-navy dark:text-slate-200">{form.tujuanPenggunaan}</dd>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div>
                      <dt className="text-[11px] text-slate-500 dark:text-slate-400">Memperoleh</dt>
                      <dd className="font-semibold text-sigap-navy dark:text-slate-200">{form.caraMemperoleh}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500 dark:text-slate-400">Salinan</dt>
                      <dd className="font-semibold text-sigap-navy dark:text-slate-200">{form.bentukSalinan}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500 dark:text-slate-400">Pengiriman</dt>
                      <dd className="font-semibold text-sigap-navy dark:text-slate-200">{form.caraPengiriman}</dd>
                    </div>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        )}

        {/* Navigasi Bawah Formulir */}
        <div className="flex flex-col gap-3 border-t border-slate-200/80 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Kolom bertanda <span className="font-bold text-red-600 dark:text-red-400">*</span> wajib
            diisi.
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            {currentStep > 1 && (
              <button
                type="button"
                onClick={() => {
                  setErrors({});
                  setServerError(null);
                  setCurrentStep((prev) => (prev === 3 ? 2 : 1));
                }}
                className="sigap-btn-secondary h-11 px-4 text-sm"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Kembali
              </button>
            )}

            {currentStep === 1 && (
              <button
                type="button"
                onClick={handleNextFromStep1}
                className="sigap-btn-primary h-11 px-5 text-sm"
              >
                Lanjut ke Informasi Diminta
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            {currentStep === 2 && (
              <button
                type="button"
                onClick={handleNextFromStep2}
                className="sigap-btn-primary h-11 px-5 text-sm"
              >
                Lanjut ke Tinjau &amp; Kirim
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            {currentStep === 3 && (
              <button
                type="submit"
                disabled={isSubmitting}
                className="sigap-btn-primary h-11 px-6 text-sm"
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
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
