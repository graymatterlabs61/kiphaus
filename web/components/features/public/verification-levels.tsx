"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { Check } from "lucide-react"
import {
  useInView,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react"
import { Fog } from "@/components/shared/fog"
import { cn } from "@/lib/utils"
import styles from "./verification-levels.module.css"
import { FOG_AT_LEVEL, VERIFICATION_LEVELS } from "@/lib/verification"
import { verificationLabel } from "@/types"

/** Scroll progress at which the pinned scene reaches levels 1 to 4. */
const STOPS = [0.14, 0.38, 0.62, 0.86]

/** A house that starts in fog and comes clear one check at a time.
 * `pinned` ties it to scroll; otherwise it plays once and the rows are buttons. */
export function VerificationLevels({ pinned = false }: { pinned?: boolean }) {
  const trackRef = useRef<HTMLElement>(null)
  const [reached, setReached] = useState(0)

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  })
  // Each level clears its share of fog over a short run, then holds.
  const scrollCover = useTransform(
    scrollYProgress,
    [0, ...STOPS.flatMap((stop) => [stop - 0.08, stop + 0.06])],
    [1, ...STOPS.flatMap((_, i) => [FOG_AT_LEVEL[i], FOG_AT_LEVEL[i + 1]])]
  )
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (pinned) setReached(STOPS.filter((stop) => progress >= stop).length)
  })

  const listRef = useRef<HTMLOListElement>(null)
  const seen = useInView(listRef, { once: true, amount: 0.6 })
  const playing = useRef(true)
  useEffect(() => {
    if (pinned || !seen || reached === 4 || !playing.current) return
    const timer = setTimeout(() => setReached(reached + 1), 1100)
    return () => clearTimeout(timer)
  }, [pinned, seen, reached])

  function select(level: number) {
    playing.current = false
    const track = trackRef.current
    if (!pinned || !track) return setReached(level)
    const top = track.getBoundingClientRect().top + scrollY
    scrollTo({
      top: top + (STOPS[level - 1] + 0.08) * (track.offsetHeight - innerHeight),
      behavior: "smooth",
    })
  }

  return (
    <section
      ref={trackRef}
      aria-labelledby="verification"
      className={cn("relative", pinned && "h-[380vh]")}
    >
      <div
        className={cn(
          "overflow-hidden",
          pinned
            ? "sticky top-0 h-svh min-h-[600px]"
            : "relative min-[1001px]:h-[min(100svh,860px)]"
        )}
      >
        <div className={styles.scene}>
          <div className={styles.house}>
            <Image
              src="/hero/villa.webp"
              alt="A white villa covered in bougainvillea at sunset, lights on in every room"
              width={1760}
              height={1181}
              sizes="(max-width: 1000px) 140vw, 80vw"
              className="h-auto w-full"
            />
          </div>
          <Fog cover={pinned ? scrollCover : FOG_AT_LEVEL[reached]} className="inset-0" />
        </div>

        <div
          className={cn(
            "gutter relative flex h-full flex-col justify-between pb-[max(28px,env(safe-area-inset-bottom))] min-[1001px]:justify-center min-[1001px]:pb-0",
            pinned
              ? "pt-[100px] min-[1001px]:pt-[74px]"
              : "min-h-[720px] pt-16 min-[1001px]:pt-0"
          )}
        >
          <div className="min-[1001px]:max-w-[430px]">
            <h2
              id="verification"
              className="font-perfectly-nineties-regular text-[clamp(36px,4.3vw,64px)] leading-[1.02] tracking-[-0.02em] text-balance"
            >
              Four checks clear the fog
            </h2>
            <p className="mt-4 max-w-[40ch] text-[16px] leading-relaxed text-muted-foreground min-[1001px]:mt-5 min-[1001px]:text-[17px]">
              Anyone can post good photos. Every listing here says how far the
              home behind them has been checked.
            </p>
          </div>

          <ol
            ref={listRef}
            className="min-[1001px]:mt-10 min-[1001px]:max-w-[390px]"
          >
            {VERIFICATION_LEVELS.map(({ level, text }) => {
              const done = reached >= level
              const open = Math.max(reached, 1) === level
              return (
                <li key={level} className="border-t border-foreground/15">
                  <button
                    type="button"
                    onClick={() => select(level)}
                    aria-current={open ? "step" : undefined}
                    className="flex min-h-[44px] w-full items-start gap-3.5 py-2.5 text-left min-[1001px]:py-3.5"
                  >
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-full border border-foreground/45 text-[12px] font-semibold transition-colors duration-500",
                        done &&
                          "border-foreground bg-foreground text-background"
                      )}
                    >
                      {done ? (
                        <Check className="size-3.5" strokeWidth={2.5} />
                      ) : (
                        level
                      )}
                    </span>
                    <span className="min-w-0">
                      <span
                        className={cn(
                          "block text-[16px] leading-6 font-semibold transition-opacity duration-500 min-[1001px]:text-[17px]",
                          !done && !open && "opacity-60"
                        )}
                      >
                        {verificationLabel[level]}
                      </span>
                      <span
                        className={cn(
                          "grid transition-[grid-template-rows,opacity] duration-600 ease-reveal",
                          open
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0"
                        )}
                      >
                        <span className="overflow-hidden text-[15px] leading-relaxed text-muted-foreground">
                          {text}
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
