"use client"

import dynamic from "next/dynamic"
import { Skeleton } from "@/components/ui/skeleton"

const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-none" />,
})

export function PropertyMap({
  lat,
  lng,
  label,
}: {
  lat: number
  lng: number
  label: string
}) {
  return (
    <div
      role="group"
      aria-label={`Map of ${label}`}
      className="isolate h-[480px] w-full overflow-hidden rounded-[26px]"
    >
      <LeafletMap lat={lat} lng={lng} />
    </div>
  )
}
