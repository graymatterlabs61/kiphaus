"use client"

import { useState } from "react"
import { PillRadio } from "@/components/features/host/pill-radio"

const rupees = (value: number) => `₹${value.toLocaleString("en-IN")}`

/** What a per-booking commission costs in a year, next to the flat fee.
 * Only arithmetic on the numbers the visitor sets. */
export function CommissionCalculator({ yearlyFee }: { yearlyFee: number }) {
  const [nights, setNights] = useState(8)
  const [price, setPrice] = useState(3500)
  const [rate, setRate] = useState("15")
  const commission = Math.round((nights * 12 * price * Number(rate)) / 100)

  return (
    <div className="surface rounded-[26px] p-[clamp(24px,3vw,44px)]">
      <output aria-live="polite" className="block">
        <span className="block text-[17px] text-muted-foreground">
          A {rate}% commission would take
        </span>
        <span className="mt-1 block text-[clamp(46px,5.4vw,84px)] leading-none font-semibold tracking-[-0.04em] tabular-nums">
          {rupees(commission)}
        </span>
        <span className="mt-3 block text-[17px]">
          a year. Kiphaus is {rupees(yearlyFee)}.
        </span>
      </output>

      <div className="mt-9 space-y-6">
        <Range
          label="Nights booked a month"
          value={nights}
          display={String(nights)}
          min={1}
          max={30}
          onChange={setNights}
        />
        <Range
          label="Your price for one night"
          value={price}
          display={rupees(price)}
          min={500}
          max={20000}
          step={250}
          onChange={setPrice}
        />
        <fieldset>
          <legend className="text-[15px] font-medium">
            Commission you pay elsewhere
          </legend>
          <div className="mt-3 flex gap-2">
            {["10", "15", "20"].map((value) => (
              <PillRadio
                key={value}
                name="commission"
                value={value}
                checked={rate === value}
                onChange={setRate}
              >
                {value}%
              </PillRadio>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  )
}

function Range({
  label,
  value,
  display,
  onChange,
  ...input
}: {
  label: string
  value: number
  display: string
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-4 text-[15px] font-medium">
        {label}
        <span className="text-[17px] font-semibold tabular-nums">
          {display}
        </span>
      </span>
      <input
        type="range"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="block h-11 w-full accent-foreground"
        {...input}
      />
    </label>
  )
}
