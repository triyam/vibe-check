"use client";

import { divIcon, type LatLngExpression } from "leaflet";
import { useMemo } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { PlaceLocation } from "@/lib/vibe";

export interface VibeMapProps {
  location: Pick<PlaceLocation, "address" | "lat" | "lng">;
  onPick: (location: { lat: number; lng: number }) => void;
}

const markerIcon = divIcon({
  className: "vibe-pin",
  iconAnchor: [19, 32],
  iconSize: [38, 38],
});

function MapClickHandler({ onPick }: { onPick: VibeMapProps["onPick"] }) {
  useMapEvents({
    click(event) {
      onPick({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });

  return null;
}

function Recenter({ center }: { center: LatLngExpression }) {
  const map = useMap();
  map.setView(center);
  return null;
}

export function VibeMap({ location, onPick }: VibeMapProps) {
  const center = useMemo<LatLngExpression>(
    () => [location.lat, location.lng],
    [location.lat, location.lng],
  );

  return (
    <div className="h-full min-h-[420px] w-full">
      <MapContainer center={center} className="h-full w-full" zoom={13} zoomControl>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler onPick={onPick} />
        <Recenter center={center} />
        <Marker icon={markerIcon} position={center}>
          <Popup>{location.address}</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
