"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { StaySearch } from "./stay-search"
import styles from "./hero-section.module.css"

// Everything place-specific in the hero lives here: swap a photo or a line of
// copy and nothing else changes. `lines` is the giant title, one array per line.
const SLIDES = [
  {
    photo: "/hero/slide-1.webp",
    position: "center 62%",
    lines: [["Welcome", "to", "Kiphaus"]],
    title: styles.titleWide,
    thumb: "/hero/thumb-watarun.webp",
    heading: "Discover Gurugram",
    text: "Discover Gurugram's best places to stay. Find suitable ones for you and your family",
  },
  {
    photo: "/hero/slide-2.webp",
    position: "center 55%",
    lines: [["Find", "place", "to", "stay"]],
    title: styles.titleWide,
    thumb: "/hero/thumb-market.webp",
    heading: "Places to stay",
    text: "Homestays, villas and farm stays, each one verified before it goes live",
  },
  {
    photo: "/hero/slide-3.webp",
    position: "center 40%",
    lines: [["Explore"], ["Kiphaus"]],
    title: styles.titleTall,
    thumb: "/hero/thumb-tuktuk.webp",
    heading: "Places to go",
    text: "Golf Course Road, Cyber City, DLF and the Aravali hills, with hosts who live there",
  },
]

const LAST = SLIDES.length - 1
const WIPE_MS = 1250
const ADVANCE_MS = 5200
const REST_SCALE = 1.04

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const vars = (values: Record<string, string | number>) =>
  values as CSSProperties

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null)
  const stackRef = useRef<HTMLDivElement>(null)
  const slideRefs = useRef<(HTMLDivElement | null)[]>([])
  const photoRefs = useRef<(HTMLDivElement | null)[]>([])
  const mistRef = useRef<HTMLDivElement>(null)
  const cloudsRef = useRef<HTMLDivElement>(null)
  const skyRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLDivElement>(null)

  const live = useRef(0)
  const queued = useRef<number | null>(null)
  const wipe = useRef<{
    from: number
    to: number
    start: number
    pose: number[]
  } | null>(null)
  const revealTimer = useRef<number>(undefined)

  const [active, setActive] = useState(0) // slide the rail is laid out for
  const [caption, setCaption] = useState(0) // slide the caption text belongs to
  const [revealed, setRevealed] = useState(false)

  const revealCaption = useCallback((slide: number, delay: number) => {
    window.clearTimeout(revealTimer.current)
    revealTimer.current = window.setTimeout(() => {
      setCaption(slide)
      setRevealed(true)
    }, delay)
  }, [])

  const goTo = useCallback(
    (next: number) => {
      if (wipe.current) {
        queued.current = next
        return
      }
      if (next === live.current) return
      wipe.current = {
        from: live.current,
        to: next,
        start: performance.now(),
        pose: [],
      }
      live.current = next
      setActive(next)
      setRevealed(false)
      revealCaption(next, 650)
    },
    [revealCaption]
  )

  useEffect(() => {
    revealCaption(0, 900)
    return () => window.clearTimeout(revealTimer.current)
  }, [revealCaption])

  // Restarting on every slide change gives a clicked slide its full 5.2s.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setInterval(() => {
      const searching = document.querySelector(
        "#hero-search [aria-expanded=true]"
      )
      if (document.hidden || searching || scrollY > innerHeight / 2) return
      goTo((live.current + 1) % SLIDES.length)
    }, ADVANCE_MS)
    return () => window.clearInterval(timer)
  }, [active, goTo])

  // One loop owns every per-frame style: the wipe, the slow zoom and the scroll.
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)")
    const pointer = { x: 0, y: 0 }
    const drift = { x: 0, y: 0 }
    let liveSince = performance.now()
    let raf = 0

    const zoom = (now: number) =>
      REST_SCALE + 0.0035 * Math.min((now - liveSince) / 1000, 12)

    const pose = (slide: number, scale: number, x: number, y: number) => {
      const photo = photoRefs.current[slide]
      if (photo)
        photo.style.transform = `translate3d(${x}%, ${y}%, 0) scale(${scale})`
    }

    const settle = (now: number) => {
      SLIDES.forEach((_, i) => {
        const slide = slideRefs.current[i]
        if (!slide) return
        slide.style.visibility = i === live.current ? "visible" : "hidden"
        slide.style.zIndex = ""
        slide.style.maskImage = ""
      })
      if (mistRef.current) mistRef.current.style.opacity = "0"
      wipe.current = null
      liveSince = now
      const next = queued.current
      queued.current = null
      if (next !== null) goTo(next)
    }

    const drawWipe = (now: number) => {
      const current = wipe.current!
      const t = Math.min(Math.max((now - current.start) / WIPE_MS, 0), 1)
      const incoming = slideRefs.current[current.to]
      if (t === 1 || still.matches || !incoming) return settle(now)

      const p = easeInOutCubic(t)
      const edge = p * 135
      incoming.style.visibility = "visible"
      incoming.style.zIndex = "2"
      incoming.style.maskImage = `linear-gradient(to left, #000 ${edge - 35}%, rgba(0,0,0,.6) ${edge - 17.5}%, transparent ${edge}%)`
      pose(current.to, lerp(1.12, REST_SCALE, p), lerp(2, 0, p), 0)

      // The outgoing photo leaves from wherever its slow zoom had reached.
      if (!current.pose.length) current.pose = [zoom(now), drift.x, drift.y]
      const [scale, x, y] = current.pose
      pose(current.from, lerp(scale, 1.09, p), lerp(x, -2, p), lerp(y, 0, p))

      if (mistRef.current) {
        // Centers the 34vw band on the middle of the mask's soft edge.
        mistRef.current.style.transform = `translate3d(${100.5 - edge}vw, 0, 0)`
        mistRef.current.style.opacity = String(Math.sin(Math.PI * t) * 0.95)
      }
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const hero = heroRef.current
      if (!hero) return
      if (wipe.current) drawWipe(now)
      if (still.matches || scrollY > hero.offsetHeight) return

      if (wipe.current) {
        drift.x = drift.y = 0
      } else {
        drift.x = lerp(drift.x, pointer.x * -0.6, 0.05)
        drift.y = lerp(drift.y, pointer.y * -0.5, 0.05)
        pose(live.current, zoom(now), drift.x, drift.y)
      }

      const y = Math.max(scrollY, 0)
      const vh = innerHeight
      if (stackRef.current)
        stackRef.current.style.transform = `translate3d(0, ${y * 0.42}px, 0)`
      if (cloudsRef.current)
        cloudsRef.current.style.transform = `translate3d(0, ${y * -0.38}px, 0) scale(${1 + (0.35 * y) / vh})`
      if (skyRef.current) {
        skyRef.current.style.opacity = String(Math.min(y / (0.45 * vh), 1))
        skyRef.current.style.transform = `translate3d(0, ${y * -0.12}px, 0)`
      }
      if (railRef.current) {
        const opacity = Math.max(1 - y / (0.5 * vh), 0)
        railRef.current.style.transform = `translate3d(0, ${y * 0.2}px, 0)`
        railRef.current.style.opacity = String(opacity)
        railRef.current.style.visibility = opacity ? "" : "hidden"
      }
    }

    const track = (event: PointerEvent) => {
      pointer.x = (event.clientX / innerWidth) * 2 - 1
      pointer.y = (event.clientY / innerHeight) * 2 - 1
    }
    addEventListener("pointermove", track, { passive: true })
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener("pointermove", track)
    }
  }, [goTo])

  return (
    <div className={styles.wrap}>
      <section ref={heroRef} className={styles.hero}>
        <h1 className="sr-only">
          Discover verified homestays in Gurugram. No hidden fees.
        </h1>

        <div ref={stackRef} className={styles.stack} aria-hidden="true">
          {SLIDES.map((slide, i) => (
            <div
              key={slide.photo}
              ref={(el) => {
                slideRefs.current[i] = el
              }}
              className={styles.slide}
            >
              <div
                ref={(el) => {
                  photoRefs.current[i] = el
                }}
                className={styles.photo}
              >
                <Image
                  src={slide.photo}
                  alt=""
                  fill
                  sizes="110vw"
                  preload={i === 0}
                  className="object-cover"
                  style={{ objectPosition: slide.position }}
                />
              </div>
              <div className={styles.tint} />
              <div className={cn(styles.title, slide.title)}>
                {slide.lines.map((words, line) => (
                  <div key={line} className={styles.line}>
                    {words.map((word, w) => (
                      <span key={w} className={styles.word}>
                        <span style={vars({ "--i": w })}>{word}</span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div ref={mistRef} className={styles.mist} />
        </div>

        <div ref={skyRef} className={styles.sky} aria-hidden="true">
          <div className={styles.cloud} />
        </div>
        <div ref={cloudsRef} className={styles.clouds} aria-hidden="true">
          <div className={cn(styles.cloud, styles.cloudBack)} />
          <div className={cn(styles.cloud, styles.cloudFront)} />
        </div>
        <div className={styles.fade} />

        <div
          ref={railRef}
          className={styles.rail}
          style={vars({
            "--row": LAST - active,
            "--caption-row": LAST - caption,
          })}
        >
          <div className={cn(styles.ring, styles.ringInner)} />
          <div className={cn(styles.ring, styles.ringOuter)} />

          {/* The column runs slide 3, 2, 1 from top to bottom. */}
          {SLIDES.map((slide, i) => {
            const row = LAST - i
            return (
              <button
                key={slide.photo}
                type="button"
                aria-label={slide.heading}
                aria-pressed={i === active}
                onClick={() => goTo(i)}
                className={styles.thumb}
                style={vars({
                  "--k": row,
                  "--below": LAST - active < row ? 1 : 0,
                })}
              >
                <Image
                  src={slide.thumb}
                  alt=""
                  fill
                  sizes="190px"
                  className="object-cover"
                />
              </button>
            )
          })}

          <div
            className={styles.connector}
            data-shown={revealed || undefined}
          />
          <div className={styles.caption} data-shown={revealed || undefined}>
            <span className={styles.captionBar} />
            <div className={styles.captionText}>
              <p className={styles.captionHeading}>{SLIDES[caption].heading}</p>
              <p className={styles.captionBody}>{SLIDES[caption].text}</p>
            </div>
          </div>
        </div>
      </section>

      <StaySearch />
    </div>
  )
}
