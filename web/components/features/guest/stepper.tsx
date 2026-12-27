import { Minus, Plus } from "lucide-react"

const BUTTON =
  "relative flex size-8 items-center justify-center rounded-full border border-input text-foreground transition-colors after:absolute after:-inset-1.5 hover:border-foreground disabled:pointer-events-none disabled:opacity-35"

export function Stepper({
  label,
  value,
  min = 0,
  max = 16,
  zero = "0",
  onChange,
}: {
  label: string
  value: number
  min?: number
  max?: number
  /** What 0 reads as, e.g. "Any" in a filter. */
  zero?: string
  onChange: (value: number) => void
}) {
  return (
    <div className="flex items-center gap-2.5">
      <button
        type="button"
        className={BUTTON}
        aria-label={`Fewer ${label}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus className="size-3.5" />
      </button>
      <span
        className="min-w-5 text-center text-[15px] font-semibold tabular-nums"
        aria-live="polite"
      >
        {value || zero}
      </span>
      <button
        type="button"
        className={BUTTON}
        aria-label={`More ${label}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  )
}
