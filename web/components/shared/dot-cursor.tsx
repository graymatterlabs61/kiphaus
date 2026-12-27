"use client"

import { useEffect, useRef } from "react"
import styles from "./dot-cursor.module.css"

const CLICKABLE =
  "a, button, label, input, select, textarea, summary, [role=button], [role=menuitem]"

/** Grey dot that replaces the native pointer. Mouse-only: touch keeps defaults.
 * `?rec` in the URL enlarges it for screen recordings. */
export function DotCursor() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const dot = ref.current
    if (!dot || !matchMedia("(hover: hover) and (pointer: fine)").matches)
      return
    const root = document.documentElement
    if (new URLSearchParams(location.search).has("rec")) dot.dataset.rec = ""

    const move = (event: PointerEvent) => {
      // Hide the native pointer only once the dot has a position to take over from.
      root.classList.add("dot-cursor")
      dot.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`
      dot.dataset.on = ""
      dot.toggleAttribute(
        "data-hover",
        event.target instanceof Element &&
          event.target.closest(CLICKABLE) !== null
      )
    }
    const down = () => dot.setAttribute("data-down", "")
    const up = () => dot.removeAttribute("data-down")
    const leave = () => dot.removeAttribute("data-on")

    addEventListener("pointermove", move, { passive: true })
    addEventListener("pointerdown", down)
    addEventListener("pointerup", up)
    addEventListener("pointercancel", up)
    root.addEventListener("pointerleave", leave)
    return () => {
      root.classList.remove("dot-cursor")
      removeEventListener("pointermove", move)
      removeEventListener("pointerdown", down)
      removeEventListener("pointerup", up)
      removeEventListener("pointercancel", up)
      root.removeEventListener("pointerleave", leave)
    }
  }, [])

  return <div ref={ref} className={styles.dot} aria-hidden="true" />
}
