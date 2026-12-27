import type { ReactNode } from "react"

import { FadeIn } from "@/components/motion/fade-in"
import { SkyBand } from "@/components/shared/sky-band"

/** Goes first in a `relative isolate` main: the sky is laid out against that. */
export function PageHero({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children?: ReactNode
}) {
  return (
    <section className="gutter pt-[clamp(48px,6.5vw,104px)] pb-[clamp(44px,5vw,76px)]">
      <SkyBand />
      <FadeIn inView={false}>
        <h1 className="max-w-[18ch] font-perfectly-nineties-regular text-[clamp(38px,5vw,74px)] leading-[1.06] text-balance text-foreground">
          {title}
        </h1>
        {description && (
          <p className="mt-6 max-w-[58ch] text-[17px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
        {children}
      </FadeIn>
    </section>
  )
}
