"use client"

import { useSyncExternalStore } from "react"
import { format } from "date-fns"

/** The trip a guest is putting together: set in the hero search, read by the
 * booking card and the confirm page. Dates are local "yyyy-MM-dd" strings. */
export type Stay = {
  city: string
  checkIn?: string
  checkOut?: string
  adults: number
  children: number
}

export const DEFAULT_CITY = "Gurugram"
const EMPTY: Stay = { city: DEFAULT_CITY, adults: 0, children: 0 }
const KEY = "kiphaus-stay"

let stay: Stay | null = null
const listeners = new Set<() => void>()

export const toDateParam = (date: Date) => format(date, "yyyy-MM-dd")

export function getStay(): Stay {
  if (stay) return stay
  try {
    stay = { ...EMPTY, ...JSON.parse(sessionStorage.getItem(KEY) ?? "{}") }
  } catch {
    stay = EMPTY
  }
  // A tab left open overnight can hold dates that have since passed.
  if (stay!.checkIn && stay!.checkIn < toDateParam(new Date())) {
    stay = { ...stay!, checkIn: undefined, checkOut: undefined }
  }
  return stay!
}

export function setStay(patch: Partial<Stay>) {
  stay = { ...getStay(), ...patch }
  try {
    sessionStorage.setItem(KEY, JSON.stringify(stay))
  } catch {
    // storage blocked: the in-memory copy still carries the trip across pages
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useStay(): Stay {
  return useSyncExternalStore(subscribe, getStay, () => EMPTY)
}
