"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";

interface AdminLocationPickerProps {
  lat: number | null;
  lng: number | null;
  onChangeCoords: (lat: number, lng: number) => void;
  visible?: boolean;
}

const DEFAULT_CENTER: [number, number] = [-6.9904, 110.4229];

function PickerController({
  lat,
  lng,
  onChangeCoords,
  visible,
}: {
  lat: number | null;
  lng: number | null;
  onChangeCoords: (lat: number, lng: number) => void;
  visible: boolean;
}) {
  const map = useMap();

  useMapEvents({
    click(e) {
      const nextLat = Number(e.latlng.lat.toFixed(6));
      const nextLng = Number(e.latlng.lng.toFixed(6));
      onChangeCoords(nextLat, nextLng);
    },
  });

  // Pastikan ukuran peta selalu terhitung ulang bila berada dalam kontainer yang berubah ukuran/visibilitas
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 100);
    return () => clearTimeout(timer);
  }, [map, visible]);

  // Geser peta saat koordinat diubah lewat input angka
  useEffect(() => {
    if (lat !== null && lng !== null && Number.isFinite(lat) && Number.isFinite(lng)) {
      map.panTo([lat, lng], { animate: true });
    }
  }, [map, lat, lng]);

  return null;
}

export function AdminLocationPicker({
  lat,
  lng,
  onChangeCoords,
  visible = true,
}: AdminLocationPickerProps) {
  const pinIcon = useMemo(
    () =>
      L.divIcon({
        className: "faskes-marker-icon",
        html: `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="none" stroke="#f59e0b" stroke-width="2.5"/><circle cx="16" cy="16" r="8.5" fill="#0f766e" stroke="#ffffff" stroke-width="2.5"/></svg>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      }),
    []
  );

  const hasValidPos =
    lat !== null && lng !== null && Number.isFinite(lat) && Number.isFinite(lng);
  const center: [number, number] = hasValidPos ? [lat, lng] : DEFAULT_CENTER;

  return (
    <div className="relative h-[280px] w-full overflow-hidden rounded-xl border border-slate-300 bg-slate-100 sm:h-[320px] dark:border-slate-700 dark:bg-slate-950">
      <MapContainer
        center={center}
        zoom={hasValidPos ? 14 : 12}
        scrollWheelZoom={true}
        className="h-full w-full"
        aria-label="Peta mini pemilihan titik koordinat faskes"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <PickerController
          lat={lat}
          lng={lng}
          onChangeCoords={onChangeCoords}
          visible={visible}
        />

        {hasValidPos && (
          <Marker
            position={[lat, lng]}
            icon={pinIcon}
            draggable={true}
            keyboard={true}
            title="Seret penanda atau klik peta untuk memindahkan lokasi faskes"
            eventHandlers={{
              dragend(e) {
                const pos = e.target.getLatLng();
                onChangeCoords(
                  Number(pos.lat.toFixed(6)),
                  Number(pos.lng.toFixed(6))
                );
              },
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}
