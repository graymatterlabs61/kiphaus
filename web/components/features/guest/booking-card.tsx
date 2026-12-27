"use client"

import { useEffect, useRef, useState } from "react"
import { differenceInCalendarDays, parseISO } from "date-fns"
import { setStay, useStay } from "@/hooks"
import type { Property } from "@/types"
import { MessageHostButton } from "./message-host-button"
import { ReserveButton } from "./reserve-button"
import { StayCalendar, formatStayDate, type Leg } from "./stay-calendar"
import { Stepper } from "./stepper"

/** Dates and guests come from the hero search and carry on to the confirm page. */
export function BookingCard({ property }: { property: Property }) {
  const stay = useStay()
  const [leg, setLeg] = useState<Leg | null>(null)
  const datesRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!leg) return
    const close = (event: PointerEvent | KeyboardEvent) => {
      if (
        event instanceof KeyboardEvent
          ? event.key === "Escape"
          : !datesRef.current?.contains(event.target as Node)
      )
        setLeg(null)
    }
    document.addEventListener("pointerdown", close)
    document.addEventListener("keydown", close)
    return () => {
      document.removeEventListener("pointerdown", close)
      document.removeEventListener("keydown", close)
    }
  }, [leg])

  const guests = Math.min(
    Math.max(stay.adults + stay.children, 1),
    property.guests
  )
  const nights =
    stay.checkIn && stay.checkOut
      ? differenceInCalendarDays(
          parseISO(stay.checkOut),
          parseISO(stay.checkIn)
        )
      : 0
  const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`

  const date = (name: Leg, label: string, value?: string) => (
    <button
      type="button"
      aria-expanded={leg === name}
      onClick={() => setLeg(leg === name ? null : name)}
      className="flex-1 rounded-[10px] px-4 py-3 text-left transition-colors hover:bg-card aria-expanded:bg-card"
    >
      <span className="block text-[13px] text-muted-foreground">{label}</span>
      <span className="block text-[17px] font-semibold">
        {formatStayDate(value)}
      </span>
    </button>
  )

  return (
    <div className="rounded-[18px] border border-border/60 bg-card p-6 shadow-[0_18px_50px_rgba(120,70,60,.13)]">
      <p className="text-[26px] leading-none font-semibold">
        {rupees(property.pricePerNight)}
        <span className="text-[15px] font-normal text-muted-foreground">
          /night
        </span>
      </p>

      <div ref={datesRef} className="relative mt-5">
        <div className="flex gap-1 rounded-[14px] bg-[#f4f2f2] p-1 dark:bg-muted">
          {date("in", "Check In", stay.checkIn)}
          {date("out", "Check Out", stay.checkOut)}
        </div>
        {leg && (
          <div
            role="dialog"
            aria-label="Dates"
            className="absolute top-full left-0 z-20 mt-2 animate-in rounded-[18px] bg-popover p-[18px] shadow-[0_30px_80px_rgba(90,50,45,.28)] duration-300 fade-in slide-in-from-top-2"
          >
            <StayCalendar
              leg={leg}
              onPick={(picked) => setLeg(picked === "in" ? "out" : null)}
            />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-[16px] font-medium">Guests</span>
        <Stepper
          label="guests"
          value={guests}
          min={1}
          max={property.guests}
          onChange={(adults) => setStay({ adults, children: 0 })}
        />
      </div>

      <div className="mt-5">
        <ReserveButton propertyId={property.id} />
        <MessageHostButton propertyId={property.id} />
      </div>
      <p className="mt-4 text-center text-[13px] text-muted-foreground">
        {nights > 0
          ? `${rupees(property.pricePerNight)} × ${nights} ${nights === 1 ? "night" : "nights"} is ${rupees(property.pricePerNight * nights)}. Cleaning and service fees show on the next step.`
          : "You won’t be charged yet. Exact pricing for your dates shows on the next step."}
      </p>
    </div>
  )
}
