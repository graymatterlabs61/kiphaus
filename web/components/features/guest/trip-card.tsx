import Image from "next/image"
import Link from "next/link"
import { MessageCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { WriteReviewModal } from "@/components/features/guest/write-review-modal"
import type { Trip } from "@/types"

const STATUS_LABEL: Record<Trip["status"], string> = {
  upcoming: "Upcoming",
  completed: "Completed",
  cancelled: "Cancelled",
}

const STATUS_VARIANT: Record<Trip["status"], "default" | "secondary" | "outline"> = {
  upcoming: "default",
  completed: "secondary",
  cancelled: "outline",
}

function formatDateRange(checkIn: string, checkOut: string) {
  const fmt = (value: string) =>
    new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
  return `${fmt(checkIn)} – ${fmt(checkOut)}`
}

function countdown(checkIn: string) {
  const days = Math.ceil((new Date(checkIn).getTime() - Date.now()) / 86_400_000)
  if (days <= 0) return "You\u2019re checked in"
  return days === 1 ? "Tomorrow" : `In ${days} days`
}

/** `lead` is the next trip: a large photo and how long there is to wait. */
export function TripCard({ trip, lead }: { trip: Trip; lead?: boolean }) {
  const { property } = trip
  const place =
    property.region && property.region !== property.city ? `${property.city}, ${property.region}` : property.city
  const whatsappHref = `https://wa.me/${property.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Hi ${property.hostName}, I'm messaging about my Kiphaus trip to ${property.title}.`
  )}`

  if (lead) {
    return (
      <article className="surface grid overflow-hidden rounded-[26px] min-[801px]:grid-cols-[1.35fr_1fr]">
        <Link href={`/rooms/${property.id}`} className="relative min-h-[clamp(230px,29vw,440px)] bg-muted">
          {property.images[0] && (
            <Image
              src={property.images[0]}
              alt={property.title}
              fill
              preload
              className="object-cover"
              sizes="(max-width: 800px) 92vw, 45vw"
            />
          )}
        </Link>
        <div className="flex flex-col justify-between gap-10 p-[clamp(24px,3vw,44px)]">
          <div>
            <p className="font-perfectly-nineties-regular text-[clamp(38px,4.3vw,64px)] leading-none tracking-[-0.02em]">
              {countdown(trip.checkIn)}
            </p>
            <Link
              href={`/rooms/${property.id}`}
              className="mt-6 block text-[19px] font-semibold underline-offset-4 hover:underline"
            >
              {property.title}
            </Link>
            <p className="mt-1 text-[15px] text-muted-foreground">{place}</p>
          </div>
          <div>
            <dl className="space-y-2.5 text-[15px]">
              {[
                ["Dates", formatDateRange(trip.checkIn, trip.checkOut)],
                ["Guests", String(trip.guests)],
                ["Total", `₹${trip.totalPaid.toLocaleString("en-IN")}`],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-t border-border pt-2.5">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <Button
              className="mt-7 h-[50px] w-full text-[16px] font-semibold"
              render={<a href={whatsappHref} target="_blank" rel="noopener noreferrer" />}
              nativeButton={false}
            >
              <MessageCircle className="size-5" />
              Message {property.hostName.split(" ")[0]}
            </Button>
          </div>
        </div>
      </article>
    )
  }

  return (
    <div className="flex flex-col gap-4 surface rounded-2xl p-4 sm:flex-row sm:items-center">
      <Link
        href={`/rooms/${property.id}`}
        className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-40"
      >
        {property.images[0] && (
          <Image
            src={property.images[0]}
            alt={property.title}
            fill
            className="object-cover"
            sizes="160px"
          />
        )}
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={STATUS_VARIANT[trip.status]}>{STATUS_LABEL[trip.status]}</Badge>
          <span className="text-body-sm text-smoke tracking-body-sm">
            {formatDateRange(trip.checkIn, trip.checkOut)}
          </span>
        </div>
        <Link href={`/rooms/${property.id}`} className="mt-1 block truncate font-semibold text-ink-black hover:underline">
          {property.title}
        </Link>
        <p className="truncate text-body-sm text-smoke tracking-body-sm">
          {place}, {trip.guests} {trip.guests === 1 ? "guest" : "guests"}
        </p>
        {trip.status !== "cancelled" && (
          <p className="mt-1 text-body-sm font-medium text-ink-black">
            ₹{trip.totalPaid.toLocaleString("en-IN")} total
          </p>
        )}
      </div>

      {trip.status === "upcoming" && (
        <Button
          variant="outline"
          className="w-full shrink-0 rounded-full sm:w-auto"
          render={<a href={whatsappHref} target="_blank" rel="noopener noreferrer" />}
          nativeButton={false}
        >
          <MessageCircle className="size-4" />
          Message host
        </Button>
      )}

      {trip.status === "completed" && <WriteReviewModal bookingId={trip.id} propertyTitle={property.title} />}
    </div>
  )
}
