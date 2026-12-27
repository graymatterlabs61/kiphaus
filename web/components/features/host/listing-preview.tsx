import Image from "next/image"
import { ImageIcon, type LucideIcon } from "lucide-react"
import { Fog } from "@/components/shared/fog"
import { HOST_PROPERTY_TYPES, type PropertyDraft } from "@/lib/api"

/** The listing as guests will see it, coming out of the fog as `progress`
 * goes from 0 to 1. Unanswered questions show as blank bars. */
export function ListingPreview({
  draft,
  photo,
  icon: Icon = ImageIcon,
  progress,
}: {
  draft: PropertyDraft
  photo?: string | null
  icon?: LucideIcon
  progress: number
}) {
  const type = HOST_PROPERTY_TYPES.find(
    ({ value }) => value === draft.propertyType
  )?.label
  const place = [type, draft.city].filter(Boolean).join(" in ")

  return (
    <div
      aria-hidden="true"
      className="relative flex h-full items-center justify-center overflow-hidden rounded-[64px] bg-peach"
    >
      <div className="surface w-[min(350px,74%)] overflow-hidden rounded-[26px] [filter:blur(calc(var(--fog,1)*7px))]">
        <div className="relative flex aspect-[4/3] items-center justify-center bg-muted">
          {photo ? (
            <Image
              src={photo}
              alt=""
              fill
              sizes="350px"
              className="object-cover"
            />
          ) : (
            <Icon className="size-14 opacity-55" strokeWidth={1} />
          )}
        </div>
        <div className="space-y-2.5 p-6">
          <p className="truncate text-[19px] leading-6 font-semibold">
            {draft.title || <Blank className="w-4/5" />}
          </p>
          <p className="truncate text-[15px] leading-5 text-muted-foreground">
            {place || <Blank className="w-3/5" />}
          </p>
          <p className="text-[15px] leading-5 text-muted-foreground">
            Sleeps {draft.maxGuests}, {draft.beds}{" "}
            {draft.beds === 1 ? "bed" : "beds"}
          </p>
          <p className="pt-2 text-[17px] leading-6">
            {draft.pricePerNight > 0 ? (
              <>
                <span className="font-semibold">
                  ₹{draft.pricePerNight.toLocaleString("en-IN")}
                </span>{" "}
                a night
              </>
            ) : (
              <Blank className="w-2/5" />
            )}
          </p>
        </div>
      </div>
      <Fog cover={0.76 * (1 - progress)} className="inset-0" />
    </div>
  )
}

function Blank({ className }: { className: string }) {
  return (
    <span
      className={`inline-block h-3.5 rounded-full bg-muted align-middle ${className}`}
    />
  )
}
