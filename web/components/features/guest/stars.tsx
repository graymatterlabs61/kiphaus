import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

/** Five stars filled to the exact rating. Color comes from the text color. */
export function Stars({
  rating,
  className,
}: {
  rating: number
  className?: string
}) {
  const row = (filled: boolean) =>
    Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={cn(
          "size-[1em] shrink-0",
          filled ? "fill-current" : "opacity-45"
        )}
        strokeWidth={filled ? 0 : 1.5}
      />
    ))

  return (
    <span
      role="img"
      aria-label={`Rated ${rating.toFixed(1)} out of 5`}
      className={cn("relative inline-flex shrink-0", className)}
    >
      {row(false)}
      <span
        className="absolute inset-y-0 left-0 flex gap-[inherit] overflow-hidden"
        style={{ width: `${(rating / 5) * 100}%` }}
      >
        {row(true)}
      </span>
    </span>
  )
}
