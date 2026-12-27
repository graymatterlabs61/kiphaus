"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  CalendarDays,
  MapPin,
  Send,
  UsersRound,
  type LucideIcon,
} from "lucide-react"
import { isValid, parseISO } from "date-fns"
import { DEFAULT_CITY, getStay, setStay, toDateParam, useStay } from "@/hooks"
import { searchCities } from "@/lib/mock-data"
import { cn } from "@/lib/utils"
import { StayCalendar, formatStayDate, type Leg } from "./stay-calendar"
import { Stepper } from "./stepper"
import styles from "./stay-search.module.css"

type Field = "city" | Leg | "guests"

/** Dates typed into a shared link: keep only a real, upcoming range. */
function datesFrom(params: URLSearchParams) {
  const checkIn = params.get("checkin") ?? ""
  const checkOut = params.get("checkout") ?? ""
  const real = (value: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(parseISO(value))
  if (!real(checkIn) || checkIn < toDateParam(new Date()))
    return { checkIn: undefined, checkOut: undefined }
  return {
    checkIn,
    checkOut: real(checkOut) && checkOut > checkIn ? checkOut : undefined,
  }
}

/** On the results page the bar shows the search that made the results, whether
 * it came from a link, the Back button or the bar itself. */
function SyncWithUrl() {
  const params = useSearchParams()
  useEffect(() => {
    const city = params.get("city")
    const guests = Math.min(Math.trunc(Number(params.get("guests"))) || 0, 16)
    const { adults, children } = getStay()
    setStay({
      ...(city && { city }),
      ...datesFrom(params),
      // The link only holds a total, so keep a split that already adds up.
      ...(adults + children !== guests && {
        adults: Math.max(guests, 0),
        children: 0,
      }),
    })
  }, [params])
  return null
}

/** Hung in the hero by default; `inline` sits in the page on the results screen. */
export function StaySearch({ inline = false }: { inline?: boolean }) {
  const router = useRouter()
  const stay = useStay()
  const [open, setOpen] = useState<Field | null>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    // The bar sits low in the hero, so bring the whole popover into view.
    popoverRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })
    const outside = (event: PointerEvent) => {
      if (!barRef.current?.contains(event.target as Node)) setOpen(null)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null)
    }
    document.addEventListener("pointerdown", outside)
    document.addEventListener("keydown", escape)
    return () => {
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("keydown", escape)
    }
  }, [open])

  const guests = stay.adults + stay.children

  function submit() {
    setOpen(null)
    // Nothing chosen yet: the stays below are already the answer.
    if (!inline && stay.city === DEFAULT_CITY && !stay.checkIn && !guests) {
      document.getElementById("stays")?.scrollIntoView({ behavior: "smooth" })
      return
    }
    // On the results page the filters already in the URL stay applied.
    const params = new URLSearchParams(inline ? location.search : "")
    const trip = {
      city: stay.city,
      checkin: stay.checkIn,
      checkout: stay.checkOut,
      guests: guests ? String(guests) : undefined,
    }
    for (const [key, value] of Object.entries(trip)) {
      if (value) params.set(key, value)
      else params.delete(key)
    }
    router.push(`/s?${params}`)
  }

  const field = (
    name: Field,
    Icon: LucideIcon,
    label: string,
    hint: string
  ) => (
    <button
      type="button"
      className={cn(
        styles.field,
        name === "in" && open === null && styles.resting
      )}
      aria-expanded={open === name}
      aria-haspopup="dialog"
      onClick={() => setOpen(open === name ? null : name)}
    >
      <Icon className="size-4 shrink-0" strokeWidth={1.4} />
      <span className="min-w-0">
        <span className="block truncate text-[21px] leading-tight font-medium">
          {label}
        </span>
        <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
          {hint}
        </span>
      </span>
    </button>
  )

  const popover = (label: string, className: string, children: ReactNode) => (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={label}
      className={cn(styles.popover, className)}
    >
      {children}
    </div>
  )

  return (
    <div id="hero-search" ref={barRef} className={cn(styles.bar, inline && styles.inline)}>
      {inline && <SyncWithUrl />}
      <div className={styles.fields}>
        {field("city", MapPin, stay.city, "Choose the destination")}
        {field("in", CalendarDays, "Check in", formatStayDate(stay.checkIn))}
        {field("out", CalendarDays, "Check out", formatStayDate(stay.checkOut))}
        {field(
          "guests",
          UsersRound,
          "Visitors",
          guests
            ? `${guests} ${guests === 1 ? "guest" : "guests"}`
            : "Add guests"
        )}
      </div>
      <button
        type="button"
        className={styles.send}
        aria-label="Search stays"
        onClick={submit}
      >
        <Send className="size-[18px]" strokeWidth={1.75} />
      </button>

      {open === "city" &&
        popover(
          "Destination",
          styles.underCity,
          <ul className="max-h-[280px] w-[230px] overflow-y-auto">
            {searchCities.map((city) => (
              <li key={city}>
                <button
                  type="button"
                  aria-pressed={city === stay.city}
                  className="w-full rounded-[10px] px-3 py-2 text-left text-[15px] transition-colors hover:bg-muted aria-pressed:font-semibold"
                  onClick={() => {
                    setStay({ city })
                    setOpen("in")
                  }}
                >
                  {city}
                </button>
              </li>
            ))}
          </ul>
        )}

      {(open === "in" || open === "out") &&
        popover(
          "Dates",
          styles.underDates,
          <StayCalendar
            leg={open}
            onPick={(picked) => setOpen(picked === "in" ? "out" : "guests")}
          />
        )}

      {open === "guests" &&
        popover(
          "Visitors",
          styles.underGuests,
          <div className="w-[250px] space-y-4">
            <GuestRow
              label="Adults"
              hint="13+"
              value={stay.adults}
              onChange={(adults) => setStay({ adults })}
            />
            <GuestRow
              label="Children"
              hint="2–12"
              value={stay.children}
              onChange={(children) => setStay({ children })}
            />
          </div>
        )}
    </div>
  )
}

function GuestRow({
  label,
  hint,
  value,
  onChange,
}: {
  label: string
  hint: string
  value: number
  onChange: (value: number) => void
}) {
  return (
    <div className="flex items-center justify-between">
      <span>
        <span className="block text-[16px] leading-tight font-semibold">
          {label}
        </span>
        <span className="text-[13px] text-muted-foreground">{hint}</span>
      </span>
      <Stepper label={label.toLowerCase()} value={value} onChange={onChange} />
    </div>
  )
}
