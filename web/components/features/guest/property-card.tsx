"use client"

import { useRef, type MouseEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { Heart, MapPin } from "lucide-react"
import type { Property } from "@/types"
import { cn } from "@/lib/utils"
import { SaveButton } from "./save-button"
import { Stars } from "./stars"
import { launchFlight } from "./flight-photo"

/** Must match between the card and the detail page's base layer, so the detail
 * page paints the file the browser already has. */
export const CARD_PHOTO_SIZES = "(max-width: 1000px) 50vw, 25vw"

export function HeartButton({
  property,
  className,
}: {
  property: Pick<Property, "id" | "title">
  className?: string
}) {
  return (
    <SaveButton
      propertyId={property.id}
      triggerRender={
        <button
          type="button"
          aria-label={`Save ${property.title} to wishlist`}
          className={cn(
            "group/heart flex size-[30px] items-center justify-center rounded-full bg-white text-[#1d1a1c] shadow-sm transition-transform hover:scale-110",
            className
          )}
        />
      }
    >
      <Heart className="size-4 group-aria-pressed/heart:animate-[heart-pop_.35s_var(--ease-reveal)] group-aria-pressed/heart:fill-heart group-aria-pressed/heart:text-heart" />
    </SaveButton>
  )
}

export function PropertyCard({
  property,
  preload = false,
}: {
  property: Property
  /** For cards on screen before any scrolling. */
  preload?: boolean
}) {
  const photoRef = useRef<HTMLDivElement>(null)

  function handleClick(event: MouseEvent) {
    // A modified click opens a new tab; nothing on this page should fly.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    launchFlight(property.id, photoRef.current)
  }

  return (
    <article className="group relative aspect-[203/268] rounded-[12px] shadow-[0_12px_30px_rgba(110,60,50,.16)] transition-[translate,box-shadow] duration-500 ease-reveal hover:-translate-y-1.5 hover:shadow-[0_22px_44px_rgba(110,60,50,.28)]">
      <div
        ref={photoRef}
        className="absolute inset-0 overflow-hidden rounded-[12px] bg-muted"
      >
        {property.images[0] ? (
          <Image
            src={property.images[0]}
            alt={property.title}
            fill
            preload={preload}
            sizes={CARD_PHOTO_SIZES}
            className="object-cover transition-transform duration-[1.2s] ease-reveal group-hover:scale-[1.07]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No photo yet
          </div>
        )}
      </div>
      <div className="pointer-events-none absolute inset-0 rounded-[12px] bg-[linear-gradient(180deg,transparent_48%,rgba(29,18,20,.78))]" />

      <Link
        href={`/rooms/${property.id}`}
        onClick={handleClick}
        className="absolute inset-0 rounded-[12px] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring"
      >
        <span className="sr-only">
          {property.title}, {property.city}
        </span>
      </Link>

      <p className="pointer-events-none absolute top-3 left-3 rounded-[6px] bg-white/82 px-2 py-1 text-[11.5px] leading-tight font-semibold text-[#1d1a1c] backdrop-blur-[6px]">
        ₹{property.pricePerNight.toLocaleString("en-IN")}
        <span className="opacity-60">/night</span>
      </p>
      <HeartButton property={property} className="absolute top-2.5 right-2.5" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3.5 text-white">
        <h3 className="truncate text-[15.5px] leading-snug font-semibold">
          {property.title}
        </h3>
        <p className="mt-0.5 flex items-center gap-1 text-[12px] text-white/85">
          <MapPin className="size-3 shrink-0" strokeWidth={1.75} />
          <span className="truncate">
            {property.region && property.region !== property.city
              ? `${property.city}, ${property.region}`
              : property.city}
          </span>
        </p>
        <p className="mt-1.5 flex items-center gap-1.5 text-[12px] font-medium">
          {property.rating > 0 ? (
            <>
              <Stars rating={property.rating} className="gap-0.5 text-star" />
              {property.rating.toFixed(1)}
            </>
          ) : (
            "New on Kiphaus"
          )}
        </p>
      </div>
    </article>
  )
}
