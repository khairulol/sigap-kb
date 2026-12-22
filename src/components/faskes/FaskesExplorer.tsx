"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  List,
  Loader2,
  Map as MapIcon,
  MapPin,
  Navigation,
  RotateCcw,
  Search,
  X,
  XCircle,
} from "lucide-react";
import type { FaskesItem } from "@/lib/faskes";
import {
  formatJarakKm,
  hitungJarakKm,
  LAYANAN_FASKES_LIST,
  type LayananFaskesId,
} from "@/lib/faskes-utils";
import {
  buildMarkerSvgString,
  getDisplayJenisLabel,
  JENIS_FASKES_VISUALS,
} from "./faskes-markers";

const FaskesMap = dynamic(
  () => import("./FaskesMap").then((mod) => mod.FaskesMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[440px] w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-sm text-slate-600 sm:h-[520px] lg:h-[560px] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
        Memuat peta OpenStreetMap...
      </div>
    ),
  }
);

export interface InitialFaskesFilters {
  kecamatan: string;
  jenis: string;
  kepemilikan: string;
  layanan: LayananFaskesId | "";
  q: string;
}

interface FaskesExplorerProps {
  items: FaskesItem[];
  kecamatanList: string[];
  jenisList: string[];
  kepemilikanList: string[];
  initialFilters: InitialFaskesFilters;
}

export function FaskesExplorer({
  items,
  kecamatanList,
  jenisList,
  kepemilikanList,
  initialFilters,
}: FaskesExplorerProps) {
  const router = useRouter();

  const [kecamatan, setKecamatan] = useState(initialFilters.kecamatan);
  const [jenis, setJenis] = useState(initialFilters.jenis);
  const [kepemilikan, setKepemilikan] = useState(initialFilters.kepemilikan);
  const [layanan, setLayanan] = useState<LayananFaskesId | "">(initialFilters.layanan);
  const [query, setQuery] = useState(initialFilters.q);

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [perlengkapanOpen, setPerlengkapanOpen] = useState(false);

  const [mobileTab, setMobileTab] = useState<"peta" | "daftar">("peta");
  const [isDesktop, setIsDesktop] = useState(false);

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const detailRef = useRef<HTMLElement>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Sinkronkan filter aktif ke parameter URL
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const params = new URLSearchParams();
    if (kecamatan) params.set("kecamatan", kecamatan);
    if (jenis) params.set("jenis", jenis);
    if (kepemilikan) params.set("kepemilikan", kepemilikan);
    if (layanan) params.set("layanan", layanan);
    const trimmedQ = query.trim();
    if (trimmedQ) params.set("q", trimmedQ);

    const qs = params.toString();
    router.replace(qs ? `/faskes?${qs}` : "/faskes", { scroll: false });
  }, [kecamatan, jenis, kepemilikan, layanan, query, router]);

  const filteredWithDistance = useMemo(() => {
    const q = query.trim().toLowerCase();

    const matched = items.filter((item) => {
      if (kecamatan && item.kecamatan !== kecamatan) return false;
      if (jenis && item.jenis !== jenis) return false;
      if (kepemilikan && item.kepemilikan !== kepemilikan) return false;
      if (layanan && !item.layananStatus[layanan]) return false;
      if (
        q &&
        !item.nama.toLowerCase().includes(q) &&
        !item.kelurahan.toLowerCase().includes(q) &&
        !item.alamat.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const withDist = matched.map((item) => ({
      ...item,
      jarakKm: userLocation
        ? hitungJarakKm(userLocation.lat, userLocation.lng, item.lat, item.lng)
        : null,
    }));

    if (userLocation) {
      withDist.sort((a, b) => (a.jarakKm ?? Infinity) - (b.jarakKm ?? Infinity));
    }

    return withDist;
  }, [items, kecamatan, jenis, kepemilikan, layanan, query, userLocation]);

  const selectedItem = useMemo(() => {
    if (selectedId === null) return null;
    return filteredWithDistance.find((item) => item.id === selectedId) ?? null;
  }, [filteredWithDistance, selectedId]);

  const hasActiveFilter = Boolean(kecamatan || jenis || kepemilikan || layanan || query.trim());

  function handleSelectFaskes(id: number) {
    setSelectedId(id);
    setPerlengkapanOpen(false);
    setTimeout(() => {
      detailRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 50);
  }

  function handleResetFilters() {
    setKecamatan("");
    setJenis("");
    setKepemilikan("");
    setLayanan("");
    setQuery("");
    setSelectedId(null);
  }

  function handleFindNearest() {
    setGeoError(null);

    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGeoError("Browser Anda tidak mendukung fitur lokasi (geolocation).");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError(
            "Izin akses lokasi ditolak. Anda tetap dapat memilih kecamatan atau mencari nama faskes secara manual."
          );
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setGeoError(
            "Informasi lokasi perangkat sedang tidak tersedia. Coba lagi beberapa saat atau gunakan filter kecamatan."
          );
        } else if (err.code === err.TIMEOUT) {
          setGeoError("Permintaan lokasi melebihi batas waktu. Silakan coba tekan tombol sekali lagi.");
        } else {
          setGeoError("Gagal membaca lokasi perangkat Anda.");
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  }

  const inputBase =
    "mt-1.5 block h-10 w-full rounded-xl border border-slate-300/90 bg-sigap-bg/60 px-3 text-sm text-sigap-navy transition focus:border-sigap-teal focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100";

  return (
    <div className="space-y-6">
      {/* Panel Filter Modern */}
      <section
        aria-label="Filter dan pencarian fasilitas kesehatan"
        className="sigap-card p-5 sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Pencarian nama atau kelurahan */}
          <div className="sm:col-span-2 lg:col-span-1">
            <label
              htmlFor="faskes-search"
              className="block text-xs font-bold tracking-wide text-sigap-navy uppercase dark:text-slate-300"
            >
              Cari Faskes / Kelurahan
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <input
                id="faskes-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Contoh: Hermina, Pekunden..."
                className="h-10 w-full rounded-xl border border-slate-300/90 bg-sigap-bg/60 pl-9 pr-8 text-sm text-sigap-navy placeholder:text-slate-500 transition focus:border-sigap-teal focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Hapus pencarian faskes"
                  className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Kecamatan */}
          <div>
            <label
              htmlFor="faskes-kecamatan"
              className="block text-xs font-bold tracking-wide text-sigap-navy uppercase dark:text-slate-300"
            >
              Kecamatan
            </label>
            <select
              id="faskes-kecamatan"
              value={kecamatan}
              onChange={(e) => setKecamatan(e.target.value)}
              className={inputBase}
            >
              <option value="">Semua 16 Kecamatan</option>
              {kecamatanList.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>

          {/* Jenis Faskes */}
          <div>
            <label
              htmlFor="faskes-jenis"
              className="block text-xs font-bold tracking-wide text-sigap-navy uppercase dark:text-slate-300"
            >
              Jenis Faskes
            </label>
            <select
              id="faskes-jenis"
              value={jenis}
              onChange={(e) => setJenis(e.target.value)}
              className={inputBase}
            >
              <option value="">Semua Jenis</option>
              {jenisList.map((j) => (
                <option key={j} value={j}>
                  {getDisplayJenisLabel(j)}
                </option>
              ))}
            </select>
          </div>

          {/* Kepemilikan */}
          <div>
            <label
              htmlFor="faskes-kepemilikan"
              className="block text-xs font-bold tracking-wide text-sigap-navy uppercase dark:text-slate-300"
            >
              Kepemilikan
            </label>
            <select
              id="faskes-kepemilikan"
              value={kepemilikan}
              onChange={(e) => setKepemilikan(e.target.value)}
              className={inputBase}
            >
              <option value="">Semua Kepemilikan</option>
              {kepemilikanList.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter Layanan KB (4 Tombol) */}
        <div className="mt-5 flex flex-col gap-3 border-t border-slate-200/80 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div>
            <span className="block text-xs font-bold tracking-wide text-sigap-navy uppercase dark:text-slate-300">
              Filter Layanan KB (berdasarkan alat tersedia)
            </span>
            <div
              role="group"
              aria-label="Filter berdasarkan layanan KB"
              className="mt-2 flex flex-wrap gap-2"
            >
              {LAYANAN_FASKES_LIST.map((srv) => {
                const active = layanan === srv.id;
                return (
                  <button
                    key={srv.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setLayanan(active ? "" : srv.id)}
                    className={`inline-flex min-h-9 items-center rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 ${
                      active
                        ? "border-sigap-teal bg-sigap-teal text-white shadow-xs dark:border-teal-500 dark:bg-teal-600"
                        : "border-slate-300/90 bg-white text-sigap-navy hover:border-sigap-teal/50 hover:bg-sigap-mint/45 dark:border-slate-700 dark:bg-[#111C26] dark:text-slate-200 dark:hover:bg-slate-800"
                    }`}
                  >
                    {srv.label}
                  </button>
                );
              })}

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-300 bg-sigap-bg px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200/70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset Filter
                </button>
              )}
            </div>
          </div>

          {/* Tombol Faskes Terdekat (Geolocation Sisi Klien) */}
          <div className="flex flex-col items-start gap-1 sm:items-end">
            <button
              type="button"
              onClick={handleFindNearest}
              disabled={locating}
              className="sigap-btn-primary h-10 px-4 text-xs"
            >
              {locating ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Navigation className="h-4 w-4" aria-hidden="true" />
              )}
              {userLocation ? "Perbarui Lokasi Terdekat" : "Faskes terdekat dari saya"}
            </button>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Lokasi dihitung di browser, tidak disimpan atau dikirim ke server.
            </p>
          </div>
        </div>

        {geoError && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-900 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{geoError}</p>
          </div>
        )}
      </section>

      {/* Baris Status Jumlah Hasil (aria-live) & Legenda 5 Jenis Faskes */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p aria-live="polite" className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          Menampilkan <strong>{filteredWithDistance.length}</strong> dari{" "}
          <strong>{items.length}</strong> faskes
          {userLocation ? " (diurutkan dari yang terdekat)" : ""}
        </p>

        {/* Legenda Bentuk & Warna */}
        <div
          aria-label="Legenda penanda jenis fasilitas kesehatan"
          className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
        >
          {JENIS_FASKES_VISUALS.map((v) => (
            <span key={v.rawValue} className="inline-flex items-center gap-1.5">
              <span
                className="inline-flex h-5 w-5 shrink-0 items-center justify-center"
                dangerouslySetInnerHTML={{
                  __html: buildMarkerSvgString(v.rawValue, false),
                }}
              />
              <span>{v.displayLabel}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Tab Peta | Daftar khusus layar < lg (termasuk 360px) */}
      <div
        role="tablist"
        aria-label="Tampilan Peta atau Daftar Faskes"
        className="grid grid-cols-2 gap-2 lg:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "peta"}
          onClick={() => setMobileTab("peta")}
          className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition ${
            mobileTab === "peta"
              ? "border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600"
              : "border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          }`}
        >
          <MapIcon className="h-4 w-4" aria-hidden="true" />
          Peta
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "daftar"}
          onClick={() => setMobileTab("daftar")}
          className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition ${
            mobileTab === "daftar"
              ? "border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600"
              : "border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          }`}
        >
          <List className="h-4 w-4" aria-hidden="true" />
          Daftar ({filteredWithDistance.length})
        </button>
      </div>

      {/* Area Utama: Peta (Kiri) + Daftar Sinkron (Kanan) */}
      {filteredWithDistance.length === 0 ? (
        <div
          role="status"
          className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900"
        >
          <MapPin className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
            Tidak ada faskes yang cocok dengan filter saat ini
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Coba longgarkan pilihan kecamatan, jenis faskes, kepemilikan, atau hapus kata kunci
            pencarian.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Tampilkan Semua 104 Faskes
          </button>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
          {/* Peta Interaktif */}
          <div className={`lg:col-span-7 ${mobileTab === "peta" ? "block" : "hidden lg:block"}`}>
            <FaskesMap
              items={filteredWithDistance}
              selectedId={selectedId}
              onSelect={handleSelectFaskes}
              userLocation={userLocation}
              visible={isDesktop || mobileTab === "peta"}
            />
          </div>

          {/* Daftar Faskes Sinkron (Alternatif Penuh Aksesibel) */}
          <div className={`lg:col-span-5 ${mobileTab === "daftar" ? "block" : "hidden lg:block"}`}>
            <div className="max-h-[560px] space-y-2.5 overflow-y-auto rounded-2xl border border-slate-200/90 bg-white/80 p-3 shadow-xs dark:border-slate-800 dark:bg-[#0E1822]">
              <ul aria-label="Daftar fasilitas kesehatan KB" className="space-y-2.5">
                {filteredWithDistance.map((item) => {
                  const isSelected = item.id === selectedId;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectFaskes(item.id)}
                        aria-current={isSelected ? "true" : undefined}
                        className={`w-full rounded-xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 ${
                          isSelected
                            ? "border-sigap-teal bg-sigap-mint/45 shadow-[0_6px_18px_-10px_rgba(8,127,115,0.35)] dark:border-teal-500 dark:bg-teal-950/50"
                            : "border-slate-200/90 bg-white shadow-2xs hover:border-sigap-teal/45 hover:shadow-sm dark:border-slate-800 dark:bg-[#111C26] dark:hover:border-teal-700"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-start gap-2.5">
                            <span
                              className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center"
                              dangerouslySetInnerHTML={{
                                __html: buildMarkerSvgString(item.jenis, false),
                              }}
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-extrabold text-sigap-navy dark:text-white">
                                {item.nama}
                              </p>
                              <p className="mt-0.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                                {getDisplayJenisLabel(item.jenis)} · Kec. {item.kecamatan}
                              </p>
                            </div>
                          </div>

                          {item.jarakKm !== null && (
                            <span className="shrink-0 rounded-full bg-sigap-mint px-2.5 py-0.5 text-[11px] font-bold text-sigap-teal dark:bg-teal-900/70 dark:text-teal-200">
                              {formatJarakKm(item.jarakKm)}
                            </span>
                          )}
                        </div>

                        <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
                          <span className="truncate">
                            {item.alamat}, Kel. {item.kelurahan}
                          </span>
                        </p>

                        {item.layananLabels.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {LAYANAN_FASKES_LIST.filter((l) => item.layananStatus[l.id]).map(
                              (l) => (
                                <span
                                  key={l.id}
                                  className="rounded-full border border-sigap-teal/20 bg-sigap-mint/65 px-2.5 py-0.5 text-[11px] font-semibold text-sigap-teal dark:border-teal-800 dark:bg-teal-950 dark:text-teal-200"
                                >
                                  {l.label}
                                </span>
                              )
                            )}
                          </div>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Kartu Detail Faskes Terpilih */}
      {selectedItem && (
        <section
          ref={detailRef}
          aria-labelledby="detail-faskes-heading"
          className="sigap-card border-2 border-sigap-teal/70 p-5 sm:p-6 dark:border-teal-500"
        >
          <div className="flex flex-col gap-3 border-b border-slate-200/80 pb-4 sm:flex-row sm:items-start sm:justify-between dark:border-slate-800">
            <div className="flex items-start gap-3">
              <span
                className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sigap-mint/60 dark:bg-teal-950/60"
                dangerouslySetInnerHTML={{
                  __html: buildMarkerSvgString(selectedItem.jenis, false),
                }}
              />
              <div>
                <h2
                  id="detail-faskes-heading"
                  className="text-lg font-extrabold text-sigap-navy sm:text-xl dark:text-white"
                >
                  {selectedItem.nama}
                </h2>
                <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                  {getDisplayJenisLabel(selectedItem.jenis)} · Kepemilikan:{" "}
                  <strong className="text-sigap-navy dark:text-slate-200">
                    {selectedItem.kepemilikan}
                  </strong>
                  {selectedItem.jarakKm !== null && (
                    <> · Jarak: <strong className="text-sigap-teal dark:text-teal-300">{formatJarakKm(selectedItem.jarakKm)}</strong></>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${selectedItem.lat},${selectedItem.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="sigap-btn-primary h-10 px-4 text-xs"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Petunjuk arah (Google Maps)
              </a>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Tutup detail faskes"
                className="sigap-btn-secondary h-10 px-3 text-xs"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Tutup
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-5 md:grid-cols-2">
            {/* Informasi Alamat Terstruktur */}
            <dl className="space-y-3 rounded-xl bg-sigap-bg/75 p-4 text-sm dark:bg-slate-900/60">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sigap-teal dark:text-teal-400" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                    Alamat Lengkap
                  </dt>
                  <dd className="mt-0.5 font-medium text-sigap-navy dark:text-slate-100">
                    {selectedItem.alamat}
                  </dd>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                <div>
                  <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Kelurahan
                  </dt>
                  <dd className="mt-0.5 font-bold text-sigap-navy dark:text-slate-100">
                    {selectedItem.kelurahan}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Kecamatan
                  </dt>
                  <dd className="mt-0.5 font-bold text-sigap-navy dark:text-slate-100">
                    {selectedItem.kecamatan}
                  </dd>
                </div>
              </div>
            </dl>

            {/* Label 4 Layanan (Ada dan Tidak Ada — Ikon + Teks) */}
            <div>
              <h3 className="text-xs font-bold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                Status Indikatif Layanan KB (berdasarkan alat)
              </h3>
              <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {LAYANAN_FASKES_LIST.map((srv) => {
                  const tersedia = selectedItem.layananStatus[srv.id];
                  return (
                    <li
                      key={srv.id}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-semibold ${
                        tersedia
                          ? "border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                          : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400"
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        {tersedia ? (
                          <CheckCircle2
                            className="h-4 w-4 text-emerald-700 dark:text-emerald-400"
                            aria-hidden="true"
                          />
                        ) : (
                          <XCircle
                            className="h-4 w-4 text-slate-400 dark:text-slate-500"
                            aria-hidden="true"
                          />
                        )}
                        {srv.label}
                      </span>
                      <span>{tersedia ? "Ada alat" : "Tidak ada"}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Daftar 14 Perlengkapan yang Bisa Dibuka */}
          <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setPerlengkapanOpen((prev) => !prev)}
              aria-expanded={perlengkapanOpen}
              aria-controls="daftar-perlengkapan-panel"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <span>
                {perlengkapanOpen ? "Sembunyikan" : "Lihat"} Daftar Perlengkapan KB (
                {selectedItem.perlengkapan.length} alat)
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${perlengkapanOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>

            {perlengkapanOpen && (
              <div
                id="daftar-perlengkapan-panel"
                className="mt-3 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800"
              >
                <table className="w-full min-w-[320px] text-left text-xs sm:text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                    <tr>
                      <th scope="col" className="px-3 py-2 font-semibold">
                        Nama Perlengkapan
                      </th>
                      <th scope="col" className="px-3 py-2 text-right font-semibold">
                        Jumlah
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {selectedItem.perlengkapan.map((alat) => (
                      <tr key={alat.id}>
                        <td className="px-3 py-2 text-slate-800 dark:text-slate-200">
                          {alat.alat}
                        </td>
                        <td className="px-3 py-2 text-right font-medium tabular-nums">
                          {alat.jumlah > 0 ? (
                            <span className="text-emerald-800 dark:text-emerald-300">
                              {alat.jumlah} {alat.satuan}
                            </span>
                          ) : (
                            <span className="text-slate-500 dark:text-slate-400">
                              0 {alat.satuan}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
