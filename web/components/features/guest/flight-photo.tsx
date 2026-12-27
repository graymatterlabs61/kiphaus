"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"
import { useParams } from "next/navigation"

type Flight = {
  id: string
  src: string
  from: DOMRect
  landing?: Promise<void>
  landed?: boolean
}

// Module state on purpose: the flight starts on one route and lands on another.
let flight: Flight | null = null

/** Call from a stay card's click, just before the route changes. */
export function launchFlight(id: string, photo: HTMLElement | null) {
  const img = photo?.querySelector("img")
  if (!photo || !img?.currentSrc) return
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
  flight = { id, src: img.currentSrc, from: photo.getBoundingClientRect() }
}

/** Flies a copy of the card photo onto `target`. The copy lives on <body>, so it
 * survives the loading skeleton being swapped for the real page mid-flight. */
function land(current: Flight, target: HTMLElement) {
  current.landing ??= (async () => {
    const to = target.getBoundingClientRect()
    const copy = document.createElement("img")
    copy.src = current.src
    copy.alt = ""
    copy.style.cssText =
      "position:fixed;z-index:60;max-width:none;object-fit:cover;pointer-events:none"
    document.body.append(copy)

    const box = (rect: DOMRect, top: number, radius: number) => ({
      top: `${top}px`,
      left: `${rect.left}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      borderRadius: `${radius}px`,
    })
    const { from } = current
    // The router resets scroll after this runs, so aim at the document position.
    await copy
      .animate([box(from, from.top, 12), box(to, to.top + scrollY, 10)], {
        duration: 900,
        easing: "cubic-bezier(.65,0,.35,1)", // easeInOutCubic
        fill: "forwards",
      })
      .finished.catch(() => {})
    current.landed = true
    // Leave the copy up for two frames so the real photo is painted beneath it.
    requestAnimationFrame(() => requestAnimationFrame(() => copy.remove()))
  })()
  return current.landing
}

/** The detail page's main photo box. Hidden while a card photo is flying to it.
 * Without children (the loading skeleton) it shows the photo that just landed. */
export function FlightPhoto({
  children,
  className,
}: {
  children?: ReactNode
  className?: string
}) {
  const { id } = useParams<{ id: string }>()
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    const current = flight
    if (!el || current?.id !== id || current.landed) return
    let mounted = true
    el.style.visibility = "hidden"
    land(current, el).then(() => {
      if (mounted) el.style.visibility = ""
    })
    return () => {
      mounted = false
    }
  }, [id])

  return (
    <div ref={ref} className={className}>
      {children ??
        (flight?.id === id && (
          // eslint-disable-next-line @next/next/no-img-element -- reuses the card's already-cached file
          <img src={flight.src} alt="" className="size-full object-cover" />
        ))}
    </div>
  )
}
