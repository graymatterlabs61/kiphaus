"use client"

import {
  useState,
  useTransition,
  type ComponentProps,
  type SubmitEvent,
} from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { SlidersHorizontal } from "lucide-react"
import { PillRadio } from "@/components/features/host/pill-radio"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select"
import { cn } from "@/lib/utils"
import { VERIFICATION_LEVELS } from "@/lib/verification"
import { PROPERTY_TYPES, verificationLabel } from "@/types"
import { Stepper } from "./stepper"

/** Everything the panel sets, as it is named in the URL. */
const FILTERS = [
  "type",
  "priceMin",
  "priceMax",
  "bedrooms",
  "beds",
  "bathrooms",
  "pets",
  "verification",
] as const
type Filter = (typeof FILTERS)[number]

const SORT_OPTIONS = [
  { value: "", label: "Newest first" },
  { value: "price-asc", label: "Lowest price" },
  { value: "price-desc", label: "Highest price" },
  { value: "rating", label: "Best rated" },
  { value: "verified", label: "Most checks done" },
]

/** The URL is the only copy of the filters; an empty value removes one. */
function useSearchUrl() {
  const router = useRouter()
  const params = useSearchParams()
  const [pending, startTransition] = useTransition()
  function apply(changes: Partial<Record<Filter | "sort", string>>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    startTransition(() => router.push(`/s?${next}`, { scroll: false }))
  }
  return { params, pending, apply }
}

/** Sticks under the nav: the panel, then the filters people reach for most. */
export function SearchFilters({ count }: { count: number }) {
  const { params, pending, apply } = useSearchUrl()
  const [open, setOpen] = useState(false)
  const toggle = (key: Filter, value: string) => {
    const on = params.get(key) === value
    return {
      "aria-pressed": on,
      onClick: () => apply({ [key]: on ? "" : value }),
    }
  }

  return (
    <div
      data-pending={pending || undefined}
      className="filter-row gutter sticky top-[74px] z-20 flex h-16 items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Chip aria-pressed={count > 0} />}>
          <SlidersHorizontal className="size-4" strokeWidth={1.75} />
          Filters
          {count > 0 && <span className="tabular-nums">({count})</span>}
        </DialogTrigger>
        <DialogContent className="flex max-h-[88svh] flex-col gap-0 overflow-hidden rounded-[26px] p-0 text-[15px] sm:max-w-[600px]">
          <FilterForm
            params={params}
            onApply={(changes) => {
              apply(changes)
              setOpen(false)
            }}
          />
        </DialogContent>
      </Dialog>
      <span className="mx-1 h-7 w-px shrink-0 bg-foreground/15" />
      {PROPERTY_TYPES.map((type) => (
        <Chip key={type} {...toggle("type", type)}>
          {type}
        </Chip>
      ))}
      <Chip {...toggle("pets", "1")}>Pets welcome</Chip>
      <Chip {...toggle("verification", "4")}>{verificationLabel[4]}</Chip>
    </div>
  )
}

export function SortSelect() {
  const { params, apply } = useSearchUrl()
  return (
    <NativeSelect
      aria-label="Sort homes"
      value={params.get("sort") ?? ""}
      onChange={(event) => apply({ sort: event.target.value })}
      className="shrink-0 [&_select]:h-11 [&_select]:rounded-full [&_select]:border-foreground/25 [&_select]:bg-card [&_select]:pr-9 [&_select]:pl-4 [&_select]:text-[15px]"
    >
      {SORT_OPTIONS.map(({ value, label }) => (
        <NativeSelectOption key={value} value={value}>
          {label}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
}

function Chip({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "flex h-11 shrink-0 items-center gap-2 rounded-full border border-foreground/20 bg-card px-4 text-[15px] font-medium transition-colors hover:border-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background",
        className
      )}
      {...props}
    />
  )
}

/** Mounted fresh each time the panel opens, so it always starts from the URL. */
function FilterForm({
  params,
  onApply,
}: {
  params: URLSearchParams
  onApply: (changes: Partial<Record<Filter, string>>) => void
}) {
  // Kept from opening: applying changes the URL while the panel is still closing.
  const [opened] = useState(params)
  const initial = (key: Filter) => opened.get(key) ?? ""
  const [rooms, setRooms] = useState({
    bedrooms: Number(initial("bedrooms")),
    beds: Number(initial("beds")),
    bathrooms: Number(initial("bathrooms")),
  })

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const text = (key: Filter) => String(form.get(key) ?? "")
    const [low, high] = [text("priceMin"), text("priceMax")]
    const swapped = low && high && Number(low) > Number(high)
    onApply({
      type: text("type"),
      priceMin: swapped ? high : low,
      priceMax: swapped ? low : high,
      bedrooms: rooms.bedrooms ? String(rooms.bedrooms) : "",
      beds: rooms.beds ? String(rooms.beds) : "",
      bathrooms: rooms.bathrooms ? String(rooms.bathrooms) : "",
      pets: text("pets"),
      verification: text("verification"),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
      <DialogTitle className="border-b border-border px-6 py-5 text-[18px] font-semibold">
        Filters
      </DialogTitle>

      <div className="min-h-0 divide-y divide-border overflow-y-auto overscroll-contain px-6">
        <Group title="How far has it been checked?">
          <div className="-mx-3">
            {[{ level: 0, text: "Every home on Kiphaus." }, ...VERIFICATION_LEVELS].map(
              ({ level, text }) => (
                <label
                  key={level}
                  className="flex cursor-pointer items-start gap-3.5 rounded-[14px] p-3 hover:bg-muted/60 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                >
                  <input
                    type="radio"
                    name="verification"
                    value={level || ""}
                    defaultChecked={Number(initial("verification")) === level}
                    className="mt-0.5 size-5 shrink-0 accent-foreground outline-none"
                  />
                  <span>
                    <span className="block font-semibold">
                      {level
                        ? verificationLabel[level as 1 | 2 | 3 | 4]
                        : "Any"}
                      {level > 0 && level < 4 && " or more"}
                    </span>
                    <span className="mt-0.5 block text-muted-foreground">
                      {text}
                    </span>
                  </span>
                </label>
              )
            )}
          </div>
        </Group>

        <Group title="What kind of place?">
          <div className="flex flex-wrap gap-2">
            {["", ...PROPERTY_TYPES].map((type) => (
              <PillRadio
                key={type}
                name="type"
                value={type}
                defaultChecked={initial("type") === type}
              >
                {type || "Any"}
              </PillRadio>
            ))}
          </div>
        </Group>

        <Group title="Price for one night">
          <div className="grid grid-cols-2 gap-4">
            {(
              [
                ["priceMin", "From (₹)"],
                ["priceMax", "Up to (₹)"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="text-muted-foreground">
                {label}
                <Input
                  type="number"
                  inputMode="numeric"
                  name={key}
                  min={0}
                  placeholder="Any"
                  defaultValue={initial(key)}
                  className="mt-2 h-[52px] rounded-[14px] px-4 text-[17px] text-foreground md:text-[17px]"
                />
              </label>
            ))}
          </div>
        </Group>

        <Group title="Rooms and beds">
          {(["bedrooms", "beds", "bathrooms"] as const).map((key) => (
            <div key={key} className="flex h-14 items-center justify-between">
              <span className="capitalize">{key}</span>
              <Stepper
                label={key}
                zero="Any"
                max={8}
                value={rooms[key]}
                onChange={(value) => setRooms({ ...rooms, [key]: value })}
              />
            </div>
          ))}
        </Group>

        <Group title="House rules">
          <label className="flex cursor-pointer items-center gap-3.5">
            <input
              type="checkbox"
              name="pets"
              value="1"
              defaultChecked={Boolean(initial("pets"))}
              className="size-5 accent-foreground"
            />
            Pets welcome
          </label>
        </Group>
      </div>

      <div className="flex items-center justify-between border-t border-border px-6 py-4">
        <button
          type="button"
          onClick={() =>
            onApply(Object.fromEntries(FILTERS.map((key) => [key, ""])))
          }
          className="-mx-3 h-11 rounded-full px-3 font-semibold underline underline-offset-4"
        >
          Clear all
        </button>
        <Button type="submit" className="h-12 px-7 text-[15px] font-semibold">
          Show homes
        </Button>
      </div>
    </form>
  )
}

function Group({ title, children }: ComponentProps<"fieldset">) {
  return (
    <fieldset className="py-7">
      <legend className="float-left mb-4 w-full text-[18px] font-semibold">
        {title}
      </legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  )
}
