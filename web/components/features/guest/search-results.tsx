"use client"

import {
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import dynamic from "next/dynamic"
import { LayoutGrid, Map as MapIcon } from "lucide-react"
import type { Property } from "@/types"
import { cn } from "@/lib/utils"
import { PropertyCard } from "./property-card"
import { StaysGrid } from "./stays-grid"

const StaysMap = dynamic(() => import("./stays-map"), { ssr: false })

const WIDE = "(min-width: 1001px)"
function onWideChange(listener: () => void) {
  const query = matchMedia(WIDE)
  query.addEventListener("change", listener)
  return () => query.removeEventListener("change", listener)
}

/** Homes beside a map of their prices; on small screens, one or the other. */
export function SearchResults({
  homes,
  children,
}: {
  homes: Property[]
  /** Heading row, kept in the list's column so the map starts level with it. */
  children: ReactNode
}) {
  const wide = useSyncExternalStore(
    onWideChange,
    () => matchMedia(WIDE).matches,
    () => false
  )
  const [mapOpen, setMapOpen] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const topRef = useRef<HTMLDivElement>(null)
  const located = useMemo(
    () => homes.filter(({ lat, lng }) => lat !== 0 || lng !== 0),
    [homes]
  )

  // Nothing to put on a map: the cards get the whole width instead.
  if (located.length === 0) {
    return (
      <div className="gutter">
        {children}
        <StaysGrid properties={homes} />
      </div>
    )
  }

  const missing = homes.length - located.length

  return (
    <div
      ref={topRef}
      className="gutter grid scroll-mt-[138px] gap-x-[clamp(24px,2.6vw,40px)] transition-opacity duration-300 group-has-data-pending/search:opacity-50 min-[1001px]:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]"
    >
      <div className={cn(mapOpen && "hidden min-[1001px]:block")}>
        {children}
        <ul className="grid grid-cols-2 gap-[clamp(14px,1.6vw,24px)]">
          {homes.map((home, index) => (
            <li
              key={home.id}
              onPointerEnter={() => setActiveId(home.id)}
              onPointerLeave={() => setActiveId(null)}
              onFocus={() => setActiveId(home.id)}
              onBlur={() => setActiveId(null)}
            >
              <PropertyCard property={home} preload={index < 2} />
            </li>
          ))}
        </ul>
        {missing > 0 && (
          <p className="mt-6 text-[15px] text-muted-foreground">
            {missing === 1 ? "One home isn’t" : `${missing} homes aren’t`} on
            the map yet.
          </p>
        )}
      </div>

      <div className={cn("min-[1001px]:block", !mapOpen && "hidden")}>
        {/* Wide: 74 nav + 64 filter row + 16 above, 20 below. Small: the List
            button sits under the map, so it never covers the map's credit. */}
        <div
          role="group"
          aria-label="Map of these homes"
          className="isolate h-[calc(100svh-138px-92px)] overflow-hidden rounded-[26px] bg-muted min-[1001px]:sticky min-[1001px]:top-[154px] min-[1001px]:h-[calc(100svh-174px)]"
        >
          {(wide || mapOpen) && (
            <StaysMap homes={located} activeId={activeId} />
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setMapOpen(!mapOpen)
          requestAnimationFrame(() => topRef.current?.scrollIntoView())
        }}
        className="fixed bottom-[calc(28px+env(safe-area-inset-bottom))] left-1/2 z-30 flex h-12 -translate-x-1/2 items-center gap-2 rounded-full bg-primary px-6 text-[15px] font-semibold text-primary-foreground shadow-[0_10px_30px_rgba(60,30,25,.35)] min-[1001px]:hidden"
      >
        {mapOpen ? (
          <LayoutGrid className="size-4.5" strokeWidth={1.75} />
        ) : (
          <MapIcon className="size-4.5" strokeWidth={1.75} />
        )}
        {mapOpen ? "List" : "Map"}
      </button>
    </div>
  )
}
