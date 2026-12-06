"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Info,
  MapPin,
  RotateCcw,
  XCircle,
} from "lucide-react";
import {
  evaluateMopMowEligibility,
  validateMopMowInput,
  type MetodeKontrasepsiMantap,
  type MopMowEvaluationResult,
  type MopMowValidationErrors,
} from "@/lib/mop-mow-rules";

export function CekSyaratForm() {
  const [metode, setMetode] = useState<MetodeKontrasepsiMantap>("vasektomi");
  const [usia, setUsia] = useState("");
  const [jumlahAnak, setJumlahAnak] = useState("");
  const [usiaAnakTerkecil, setUsiaAnakTerkecil] = useState("");
  const [domisiliSemarang, setDomisiliSemarang] = useState<"ya" | "tidak" | "">("");

  const [errors, setErrors] = useState<MopMowValidationErrors>({});
  const [hasil, setHasil] = useState<MopMowEvaluationResult | null>(null);

  const resultRef = useRef<HTMLElement>(null);

  function handleMetodeChange(next: MetodeKontrasepsiMantap) {
    setMetode(next);
    setHasil(null);
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy.metode;
      if (next === "tubektomi") {
        delete copy.usiaAnakTerkecil;
      }
      return copy;
    });
  }

  function handleReset() {
    setUsia("");
    setJumlahAnak("");
    setUsiaAnakTerkecil("");
    setDomisiliSemarang("");
    setErrors({});
    setHasil(null);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const validation = validateMopMowInput({
      metode,
      usia,
      jumlahAnak,
      usiaAnakTerkecil: metode === "vasektomi" ? usiaAnakTerkecil : null,
      domisiliSemarang,
    });

    if (!validation.ok) {
      setErrors(validation.errors);
      setHasil(null);
      return;
    }

    setErrors({});
    const evaluation = evaluateMopMowEligibility(validation.data);
    setHasil(evaluation);
    setTimeout(() => {
      resultRef.current?.focus();
    }, 0);
  }

  const inputBase =
    "mt-1.5 block h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-500 transition dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400";
  const inputNormal =
    "border-slate-300 focus:border-teal-600 dark:border-slate-700 dark:focus:border-teal-400";
  const inputError =
    "border-red-600 bg-red-50/40 dark:border-red-500 dark:bg-red-950/20";

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
      {/* Kolom Kiri: Formulir Pendek */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900"
      >
        {/* 1. Pilih Metode */}
        <fieldset>
          <legend className="text-sm font-bold text-slate-900 dark:text-white">
            1. Pilih Metode Kontrasepsi Mantap <span className="text-red-600 dark:text-red-400">*</span>
          </legend>
          <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(
              [
                {
                  id: "vasektomi" as const,
                  title: "Vasektomi (MOP)",
                  subtitle: "Untuk pria · Operasi ringan",
                },
                {
                  id: "tubektomi" as const,
                  title: "Tubektomi (MOW)",
                  subtitle: "Untuk wanita · RS rujukan",
                },
              ]
            ).map((opt) => {
              const checked = metode === opt.id;
              return (
                <label
                  key={opt.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-3.5 transition ${
                    checked
                      ? "border-teal-700 bg-teal-50/80 dark:border-teal-500 dark:bg-teal-950/50"
                      : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-slate-700"
                  }`}
                >
                  <input
                    type="radio"
                    name="metode"
                    value={opt.id}
                    checked={checked}
                    onChange={() => handleMetodeChange(opt.id)}
                    className="mt-1 h-4 w-4 accent-teal-700 dark:accent-teal-400"
                  />
                  <span>
                    <span className="block text-sm font-bold text-slate-900 dark:text-white">
                      {opt.title}
                    </span>
                    <span className="block text-xs text-slate-600 dark:text-slate-400">
                      {opt.subtitle}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          {errors.metode && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
              {errors.metode}
            </p>
          )}
        </fieldset>

        {/* 2. Usia & Jumlah Anak */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="cek-usia"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              Usia Anda (tahun) <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              id="cek-usia"
              type="number"
              inputMode="numeric"
              min={0}
              max={100}
              value={usia}
              onChange={(e) => {
                setUsia(e.target.value);
                if (errors.usia) setErrors((prev) => ({ ...prev, usia: undefined }));
              }}
              aria-invalid={Boolean(errors.usia)}
              aria-describedby={errors.usia ? "err-cek-usia" : undefined}
              placeholder="Contoh: 32"
              className={`${inputBase} ${errors.usia ? inputError : inputNormal}`}
            />
            {errors.usia && (
              <p id="err-cek-usia" role="alert" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                {errors.usia}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="cek-jumlah-anak"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              Jumlah Anak <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              id="cek-jumlah-anak"
              type="number"
              inputMode="numeric"
              min={0}
              max={25}
              value={jumlahAnak}
              onChange={(e) => {
                setJumlahAnak(e.target.value);
                if (errors.jumlahAnak) setErrors((prev) => ({ ...prev, jumlahAnak: undefined }));
              }}
              aria-invalid={Boolean(errors.jumlahAnak)}
              aria-describedby={errors.jumlahAnak ? "err-cek-jumlah-anak" : undefined}
              placeholder="Contoh: 2"
              className={`${inputBase} ${errors.jumlahAnak ? inputError : inputNormal}`}
            />
            {errors.jumlahAnak && (
              <p
                id="err-cek-jumlah-anak"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400"
              >
                {errors.jumlahAnak}
              </p>
            )}
          </div>
        </div>

        {/* 3. Usia Anak Terkecil — HANYA untuk Vasektomi */}
        {metode === "vasektomi" && (
          <div>
            <label
              htmlFor="cek-usia-anak-terkecil"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              Usia Anak Terkecil (tahun) <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              id="cek-usia-anak-terkecil"
              type="number"
              inputMode="decimal"
              step="0.5"
              min={0}
              value={usiaAnakTerkecil}
              onChange={(e) => {
                setUsiaAnakTerkecil(e.target.value);
                if (errors.usiaAnakTerkecil) {
                  setErrors((prev) => ({ ...prev, usiaAnakTerkecil: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.usiaAnakTerkecil)}
              aria-describedby={
                errors.usiaAnakTerkecil
                  ? "hint-usia-anak err-cek-usia-anak"
                  : "hint-usia-anak"
              }
              placeholder="Contoh: 2"
              className={`${inputBase} ${errors.usiaAnakTerkecil ? inputError : inputNormal}`}
            />
            <p id="hint-usia-anak" className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Khusus vasektomi (MOP). Isi 0 jika belum memiliki anak atau anak berusia di bawah 1
              tahun.
            </p>
            {errors.usiaAnakTerkecil && (
              <p
                id="err-cek-usia-anak"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400"
              >
                {errors.usiaAnakTerkecil}
              </p>
            )}
          </div>
        )}

        {/* 4. Domisili Kota Semarang */}
        <fieldset>
          <legend className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Apakah Anda berdomisili di Kota Semarang?{" "}
            <span className="text-red-600 dark:text-red-400">*</span>
          </legend>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {(
              [
                { value: "ya" as const, label: "Ya, Kota Semarang" },
                { value: "tidak" as const, label: "Tidak" },
              ]
            ).map((opt) => {
              const checked = domisiliSemarang === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border-2 px-3.5 py-2.5 text-sm font-semibold transition ${
                    checked
                      ? "border-teal-700 bg-teal-50/80 text-teal-950 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-100"
                      : "border-slate-200 bg-white text-slate-800 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-slate-700"
                  }`}
                >
                  <input
                    type="radio"
                    name="domisiliSemarang"
                    value={opt.value}
                    checked={checked}
                    onChange={() => {
                      setDomisiliSemarang(opt.value);
                      if (errors.domisiliSemarang) {
                        setErrors((prev) => ({ ...prev, domisiliSemarang: undefined }));
                      }
                    }}
                    className="h-4 w-4 accent-teal-700 dark:accent-teal-400"
                  />
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>
          {errors.domisiliSemarang && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
              {errors.domisiliSemarang}
            </p>
          )}
        </fieldset>

        {/* Tombol Aksi */}
        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="submit"
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            Periksa Syarat Awal
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Ulangi
          </button>
        </div>
      </form>

      {/* Kolom Kanan: Panel Hasil Pengecekan */}
      <div className="lg:col-span-6">
        {hasil ? (
          <section
            ref={resultRef}
            tabIndex={-1}
            aria-labelledby="hasil-cek-syarat-heading"
            className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7 dark:border-slate-800 dark:bg-slate-900"
          >
            {/* Status Utama (Ikon + Teks, tidak hanya warna) */}
            <div
              className={`rounded-xl border-2 p-4 sm:p-5 ${
                hasil.memenuhiSyaratAwal
                  ? "border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/40"
                  : "border-amber-400 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/40"
              }`}
            >
              <div className="flex items-start gap-3">
                {hasil.memenuhiSyaratAwal ? (
                  <CheckCircle2
                    className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="mt-0.5 h-6 w-6 shrink-0 text-amber-700 dark:text-amber-400"
                    aria-hidden="true"
                  />
                )}
                <div>
                  <p className="text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300">
                    Hasil Pengecekan · {hasil.metodeLabel}
                  </p>
                  <h2
                    id="hasil-cek-syarat-heading"
                    className={`mt-1 text-xl font-extrabold ${
                      hasil.memenuhiSyaratAwal
                        ? "text-emerald-950 dark:text-emerald-100"
                        : "text-amber-950 dark:text-amber-100"
                    }`}
                  >
                    {hasil.statusLabel}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    {hasil.ringkasan}
                  </p>
                </div>
              </div>
            </div>

            {/* Rincian Tiap Syarat */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Rincian Evaluasi Persyaratan
              </h3>
              <ul className="mt-3 space-y-2.5">
                {hasil.syarat.map((item) => (
                  <li
                    key={item.kode}
                    className={`rounded-xl border p-3.5 ${
                      item.terpenuhi
                        ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900 dark:bg-emerald-950/20"
                        : "border-red-200 bg-red-50/40 dark:border-red-900/80 dark:bg-red-950/20"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                        {item.terpenuhi ? (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400"
                            aria-hidden="true"
                          />
                        ) : (
                          <XCircle
                            className="h-4 w-4 shrink-0 text-red-700 dark:text-red-400"
                            aria-hidden="true"
                          />
                        )}
                        {item.judul}
                      </span>

                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          item.terpenuhi
                            ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/70 dark:text-emerald-100"
                            : "bg-red-100 text-red-900 dark:bg-red-900/70 dark:text-red-100"
                        }`}
                      >
                        {item.terpenuhi ? "Terpenuhi" : "Tidak terpenuhi"}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
                      {item.alasan}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Info Layanan Rujukan */}
            <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700 sm:text-sm dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
              {hasil.layananLanjutan}
            </p>

            {/* Tautan ke Peta Faskes dengan filter layanan sesuai */}
            <div>
              <Link
                href={`/faskes?layanan=${hasil.metode}`}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {hasil.metode === "vasektomi"
                  ? "Cari faskes yang melayani vasektomi"
                  : "Cari faskes yang melayani tubektomi"}
              </Link>
            </div>

            {/* Catatan Skrining Kesehatan Wajib */}
            <div
              role="note"
              className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs leading-relaxed text-sky-950 sm:text-sm dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-100"
            >
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-sky-700 dark:text-sky-300"
                aria-hidden="true"
              />
              <p>
                <strong>Catatan Penting:</strong> Hasil pengecekan ini hanya merupakan{" "}
                <strong>informasi awal</strong>. Keputusan akhir kelayakan layanan tetap berada pada
                hasil <strong>skrining kesehatan oleh dokter atau petugas kesehatan</strong>.
              </p>
            </div>
          </section>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/80 p-6 sm:p-8 dark:border-slate-700 dark:bg-slate-900/50">
            <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-200">
              <AlertCircle className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              <h2 className="text-base font-bold">Ringkasan Syarat Awal</h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Isi formulir di samping lalu tekan <strong>Periksa Syarat Awal</strong> untuk melihat
              hasil evaluasi lengkap.
            </p>

            <div className="mt-5 space-y-4 text-xs leading-relaxed sm:text-sm">
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="font-bold text-slate-900 dark:text-white">Vasektomi (MOP)</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-slate-700 dark:text-slate-300">
                  <li>Berdomisili di Kota Semarang (KTP / surat domisili)</li>
                  <li>Usia minimal 30 tahun</li>
                  <li>Jumlah anak minimal 2 orang</li>
                  <li>Usia anak terkecil minimal 2 tahun</li>
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="font-bold text-slate-900 dark:text-white">Tubektomi (MOW)</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-slate-700 dark:text-slate-300">
                  <li>Berdomisili di Kota Semarang (KTP / surat domisili)</li>
                  <li>Jumlah anak minimal 2 orang</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
