"use client"

import { useRef, useState } from "react"
import { latLng, type Map as LeafletMap } from "leaflet"
import { House, LocateFixed, MapPin } from "lucide-react"
import { MapContainer, ZoomControl, useMapEvents } from "react-leaflet"
import { MapTiles } from "@/components/shared/map-tiles"
import { cn } from "@/lib/utils"

const GURUGRAM = { lat: 28.4595, lng: 77.0266 }

/** The pin stays in the middle and the map moves under it, so the arrow keys
 * place it as well as a finger does. `onChange` fires only once it has moved. */
export default function PinMap({
  lat,
  lng,
  address,
  onChange,
}: {
  lat: number | null
  lng: number | null
  /** Shown over the map, to check the pin against. */
  address?: string
  onChange: (lat: number, lng: number) => void
}) {
  const placed = lat !== null && lng !== null
  const [start] = useState(placed ? { lat, lng } : GURUGRAM)
  const [map, setMap] = useState<LeafletMap | null>(null)
  const [moving, setMoving] = useState(false)
  const [locating, setLocating] = useState(false)
  const [refused, setRefused] = useState(false)

  function locate() {
    setLocating(true)
    setRefused(false)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false)
        map?.setView([coords.latitude, coords.longitude], 17)
      },
      () => {
        setLocating(false)
        setRefused(true)
      },
      { enableHighAccuracy: true, timeout: 10_000 }
    )
  }

  return (
    <div>
      <div
        role="group"
        aria-label="Map. Drag it or use the arrow keys until the pin is on your home."
        className="relative isolate h-[clamp(320px,46svh,460px)] overflow-hidden rounded-[26px] bg-muted"
      >
        <MapContainer
          ref={setMap}
          center={start}
          zoom={placed ? 16 : 13}
          zoomControl={false}
          className="size-full"
        >
          <MapTiles />
          <ZoomControl position="bottomright" />
          <CenterWatcher
            start={start}
            onMoving={setMoving}
            onChange={onChange}
          />
        </MapContainer>

        {address && (
          <p className="pointer-events-none absolute inset-x-3 top-3 z-[1000] flex items-center gap-3 rounded-[18px] bg-card px-4 py-3 text-left text-[15px] leading-snug shadow-[0_6px_20px_rgba(60,30,25,.18)]">
            <MapPin className="size-4.5 shrink-0" strokeWidth={1.75} />
            {address}
          </p>
        )}

        {/* The tip of the tail is the exact centre of the map. */}
        <div className="pointer-events-none absolute top-1/2 left-1/2 z-[1000]">
          <span className="absolute size-2 -translate-1/2 rounded-full bg-foreground/45 blur-[2px]" />
          <div
            className={cn(
              "absolute bottom-0 flex -translate-x-1/2 flex-col items-center transition-transform duration-300 ease-reveal",
              moving && "-translate-y-3"
            )}
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-foreground text-background">
              <House className="size-5.5" strokeWidth={1.75} />
            </span>
            <span className="-mt-px h-2.5 w-3.5 bg-foreground [clip-path:polygon(0_0,100%_0,50%_100%)]" />
          </div>
          {!placed && !moving && (
            <span className="absolute top-3 -translate-x-1/2 rounded-full bg-foreground px-4 py-2 text-[14px] font-semibold whitespace-nowrap text-background">
              Drag the map to place the pin
            </span>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={locate}
        disabled={locating}
        className="mt-3 -ml-3 inline-flex h-11 items-center gap-2.5 rounded-full px-3 text-[15px] font-semibold underline-offset-4 hover:underline disabled:opacity-60"
      >
        <LocateFixed className="size-4.5" strokeWidth={1.75} />
        {locating ? "Finding you" : "Use my current location"}
      </button>
      {refused && (
        <p role="alert" className="text-[15px] text-muted-foreground">
          Your browser didn&rsquo;t share a location. Drag the map instead.
        </p>
      )}
    </div>
  )
}

function CenterWatcher({
  start,
  onMoving,
  onChange,
}: {
  start: { lat: number; lng: number }
  onMoving: (moving: boolean) => void
  onChange: (lat: number, lng: number) => void
}) {
  const last = useRef(start)
  const map = useMapEvents({
    movestart: () => onMoving(true),
    moveend: () => {
      onMoving(false)
      // Resizing the window also "moves" the map, by less than a pixel or two.
      const before = map.latLngToContainerPoint(latLng(last.current))
      if (before.distanceTo(map.getSize().divideBy(2)) < 3) return
      const { lat, lng } = map.getCenter()
      last.current = { lat, lng }
      onChange(lat, lng)
    },
  })
  return null
}
