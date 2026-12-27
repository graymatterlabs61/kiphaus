"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { searchCities } from "@/lib/mock-data"

const ELSEWHERE = ["New Delhi", "Noida"]

/** Says why nothing came back, then offers the one step that fixes it. */
export function EmptyState({ city }: { city?: string }) {
  const params = useSearchParams()
  const outside =
    city && (ELSEWHERE.includes(city) || !searchCities.includes(city))
  const narrowed = [...params.keys()].some(
    (key) => !["city", "sort"].includes(key)
  )

  const [title, text, href, action] = outside
    ? [
        `No homes in ${city} yet`,
        "Every home on Kiphaus is in Gurugram for now.",
        "/s?city=Gurugram",
        "See homes in Gurugram",
      ]
    : narrowed
      ? [
          "Nothing fits all of that",
          "Try other dates, or take the filters off and start again.",
          `/s?city=${encodeURIComponent(city ?? "Gurugram")}`,
          "Clear dates and filters",
        ]
      : [
          `No homes in ${city ?? "Gurugram"} yet`,
          "New ones appear here once their host finishes the first checks.",
          "/s?city=Gurugram",
          "See homes in Gurugram",
        ]

  return (
    <div className="flex min-h-[52vh] flex-col items-start justify-center">
      <h1 className="font-perfectly-nineties-regular text-[clamp(36px,4.3vw,64px)] leading-[1.04] tracking-[-0.02em] text-balance">
        {title}
      </h1>
      <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-muted-foreground">
        {text}
      </p>
      <Button
        className="mt-8 h-12 px-7 text-[16px] font-semibold"
        render={<Link href={href} />}
        nativeButton={false}
      >
        {action}
      </Button>
    </div>
  )
}
