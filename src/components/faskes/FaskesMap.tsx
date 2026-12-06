"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo } from "react";
import { CircleMarker, MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";
import type { FaskesItem } from "@/lib/faskes";
import { buildMarkerSvgString, getDisplayJenisLabel } from "./faskes-markers";

interface FaskesMapProps {
  items: FaskesItem[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  userLocation: { lat: number; lng: number } | null;
  visible: boolean;
}

const SEMARANG_CENTER: [number, number] = [-7.0051, 110.4381];

function MapController({
  items,
  selectedId,
  visible,
}: {
  items: FaskesItem[];
  selectedId: number | null;
  visible: boolean;
}) {
  const map = useMap();

  // Panggil invalidateSize setiap kali tab Peta dibuka agar peta tidak tampil kosong di 360px
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 80);
    return () => clearTimeout(timer);
  }, [map, visible]);

  // Sesuaikan batas peta ke hasil filter saat daftar faskes berubah
  useEffect(() => {
    if (!visible) return;
    if (items.length === 0) {
      map.setView(SEMARANG_CENTER, 12);
      return;
    }
    if (items.length === 1) {
      map.setView([items[0].lat, items[0].lng], 15);
      return;
    }
    const bounds = L.latLngBounds(items.map((item) => [item.lat, item.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
  }, [map, items, visible]);

  // Geser halus ke faskes yang dipilih dari daftar
  useEffect(() => {
    if (!visible || selectedId === null) return;
    const found = items.find((i) => i.id === selectedId);
    if (found) {
      map.panTo([found.lat, found.lng], { animate: true });
    }
  }, [map, items, selectedId, visible]);

  return null;
}

export function FaskesMap({
  items,
  selectedId,
  onSelect,
  userLocation,
  visible,
}: FaskesMapProps) {
  const iconCache = useMemo(() => {
    const map = new Map<string, L.DivIcon>();
    return (jenis: string, selected: boolean) => {
      const key = `${jenis}-${selected ? "sel" : "norm"}`;
      let icon = map.get(key);
      if (!icon) {
        const size = selected ? 34 : 26;
        icon = L.divIcon({
          className: "faskes-marker-icon",
          html: buildMarkerSvgString(jenis, selected),
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        });
        map.set(key, icon);
      }
      return icon;
    };
  }, []);

  return (
    <div className="relative h-[440px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-[520px] lg:h-[560px] dark:border-slate-800 dark:bg-slate-900">
      <MapContainer
        center={SEMARANG_CENTER}
        zoom={12}
        scrollWheelZoom={true}
        className="h-full w-full"
        aria-label="Peta interaktif fasilitas kesehatan KB Kota Semarang"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapController items={items} selectedId={selectedId} visible={visible} />

        {userLocation && (
          <CircleMarker
            center={[userLocation.lat, userLocation.lng]}
            radius={8}
            pathOptions={{
              color: "#ffffff",
              weight: 2.5,
              fillColor: "#0284c7",
              fillOpacity: 1,
            }}
          >
            <Tooltip direction="top" offset={[0, -8]}>
              Lokasi Anda saat ini
            </Tooltip>
          </CircleMarker>
        )}

        {items.map((item) => {
          const isSelected = item.id === selectedId;
          return (
            <Marker
              key={item.id}
              position={[item.lat, item.lng]}
              icon={iconCache(item.jenis, isSelected)}
              keyboard={true}
              title={`${item.nama} (${getDisplayJenisLabel(item.jenis)}, Kec. ${item.kecamatan})`}
              alt={`${item.nama} - ${getDisplayJenisLabel(item.jenis)}`}
              zIndexOffset={isSelected ? 500 : 0}
              eventHandlers={{
                click: () => onSelect(item.id),
              }}
            >
              <Tooltip direction="top" offset={[0, -12]}>
                <div className="text-xs">
                  <p className="font-bold">{item.nama}</p>
                  <p>
                    {getDisplayJenisLabel(item.jenis)} · Kec. {item.kecamatan}
                  </p>
                </div>
              </Tooltip>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
