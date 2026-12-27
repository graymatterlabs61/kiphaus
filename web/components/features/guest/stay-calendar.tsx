"use client"

import { addDays, format, parseISO, startOfToday } from "date-fns"
import { Calendar } from "@/components/ui/calendar"
import { setStay, toDateParam, useStay } from "@/hooks"

export type Leg = "in" | "out"

export function formatStayDate(date?: string) {
  return date ? format(parseISO(date), "MMM d") : "Add date"
}

/** Two-tap range picker for the current stay. `leg` says which end the next tap
 * sets; `onPick` reports the end that was just set so the caller can advance. */
export function StayCalendar({
  leg,
  onPick,
}: {
  leg: Leg
  onPick: (picked: Leg) => void
}) {
  const stay = useStay()
  const from = stay.checkIn ? parseISO(stay.checkIn) : undefined
  const to = stay.checkOut ? parseISO(stay.checkOut) : undefined
  const pickingOut = leg === "out" && from !== undefined

  return (
    <Calendar
      mode="range"
      weekStartsOn={1}
      showOutsideDays={false}
      defaultMonth={(leg === "out" ? to : from) ?? from}
      selected={from ? { from, to } : undefined}
      disabled={{ before: pickingOut ? addDays(from, 1) : startOfToday() }}
      onSelect={(_, day) => {
        const picked = toDateParam(day)
        if (pickingOut) {
          setStay({ checkOut: picked })
          onPick("out")
        } else {
          const keepOut = stay.checkOut && stay.checkOut > picked
          setStay({
            checkIn: picked,
            checkOut: keepOut ? stay.checkOut : undefined,
          })
          onPick("in")
        }
      }}
      className="bg-transparent p-0 [--cell-size:34px]"
    />
  )
}
