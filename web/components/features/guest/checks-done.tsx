import { Check } from "lucide-react"
import { VERIFICATION_LEVELS } from "@/lib/verification"
import { cn } from "@/lib/utils"
import { verificationLabel } from "@/types"

/** Which of the four checks this home's host has passed. `level` is 0 for a
 * host who hasn't finished any. */
export function ChecksDone({ level }: { level: number }) {
  return (
    <section aria-labelledby="checks">
      <h2
        id="checks"
        className="font-perfectly-nineties-regular text-[clamp(28px,2.9vw,42px)] leading-[1.08] tracking-[-0.01em] text-foreground"
      >
        {level > 0
          ? `${level} of 4 checks done`
          : "No checks done on this home yet"}
      </h2>
      <ol className="mt-8 grid gap-x-[clamp(20px,2.6vw,40px)] gap-y-8 min-[641px]:grid-cols-2 min-[1001px]:grid-cols-4">
        {VERIFICATION_LEVELS.map(({ level: step, text }) => {
          const done = level >= step
          return (
            <li key={step} className="border-t border-foreground/15 pt-5">
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-full border border-dashed border-foreground/45 text-[13px] font-semibold",
                  done &&
                    "border-solid border-foreground bg-foreground text-background"
                )}
              >
                {done ? (
                  <Check
                    className="size-4"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                ) : (
                  <span aria-hidden="true">{step}</span>
                )}
              </span>
              <h3 className="mt-4 text-[17px] font-semibold">
                {done ? verificationLabel[step] : `Not ${verificationLabel[step]}`}
              </h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
                {text}
              </p>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
