"use client"

import { Circle, MapContainer } from "react-leaflet"
import { MapTiles } from "@/components/shared/map-tiles"

/** The neighbourhood, not the front door: that comes after booking. */
export default function LeafletMap({ lat, lng }: { lat: number; lng: number }) {
  return (
    <MapContainer
      center={[lat, lng]}
      zoom={14}
      scrollWheelZoom={false}
      className="h-full w-full"
    >
      <MapTiles />
      <Circle
        center={[lat, lng]}
        radius={350}
        pathOptions={{ className: "home-area" }}
      />
    </MapContainer>
  )
}
