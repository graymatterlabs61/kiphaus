"use client"

import { useEffect, useMemo } from "react"
import Image from "next/image"
import Link from "next/link"
import { divIcon, latLngBounds, type LatLngBounds } from "leaflet"
import {
  MapContainer,
  Marker,
  Popup,
  ZoomControl,
  useMap,
} from "react-leaflet"
import { MapTiles } from "@/components/shared/map-tiles"
import type { Property } from "@/types"

const FIT = { padding: [56, 56] as [number, number], maxZoom: 14 }

/** `homes` must keep its identity between renders: a new list refits the map. */
export default function StaysMap({
  homes,
  activeId,
}: {
  homes: Property[]
  activeId: string | null
}) {
  const bounds = useMemo(
    () => latLngBounds(homes.map(({ lat, lng }) => [lat, lng])),
    [homes]
  )
  return (
    <MapContainer
      bounds={bounds}
      boundsOptions={FIT}
      zoomControl={false}
      className="size-full"
    >
      <MapTiles />
      <ZoomControl position="topright" />
      <FitTo bounds={bounds} />
      {homes.map((home) => (
        <PricePin key={home.id} home={home} active={home.id === activeId} />
      ))}
    </MapContainer>
  )
}

function FitTo({ bounds }: { bounds: LatLngBounds }) {
  const map = useMap()
  useEffect(() => {
    map.fitBounds(bounds, { ...FIT, animate: false })
  }, [map, bounds])
  return null
}

function PricePin({ home, active }: { home: Property; active: boolean }) {
  const price = `₹${home.pricePerNight.toLocaleString("en-IN")}`
  const icon = useMemo(
    () =>
      divIcon({
        className: "price-pin-box",
        iconSize: [76, 44],
        html: `<span class="price-pin${active ? " is-active" : ""}">${price}</span>`,
      }),
    [price, active]
  )
  return (
    <Marker
      position={[home.lat, home.lng]}
      icon={icon}
      title={home.title}
      zIndexOffset={active ? 1000 : 0}
      riseOnHover
    >
      <Popup
        closeButton={false}
        minWidth={240}
        maxWidth={240}
        autoPanPadding={[24, 24]}
      >
        <Link href={`/rooms/${home.id}`} className="block">
          {home.images[0] && (
            <span className="relative block aspect-[4/3]">
              <Image
                src={home.images[0]}
                alt=""
                fill
                sizes="240px"
                className="object-cover"
              />
            </span>
          )}
          <span className="block p-4">
            <span className="block text-[16px] leading-snug font-semibold">
              {home.title}
            </span>
            <span className="mt-1 block text-muted-foreground">
              {home.verificationLevel || 0} of 4 checks done
            </span>
            <span className="mt-2 flex justify-between">
              <span>
                <span className="font-semibold">{price}</span> a night
              </span>
              {home.rating > 0 ? home.rating.toFixed(1) : "New"}
            </span>
          </span>
        </Link>
      </Popup>
    </Marker>
  )
}
