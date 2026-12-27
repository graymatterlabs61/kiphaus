/** Peach sky and the hero's cloud bank behind the top of a page.
 * Sits under the content, so the positioned parent needs `isolate`. */
export function SkyBand() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[460px] bg-[linear-gradient(180deg,var(--peach)_20%,var(--background))]"
    >
      <div className="absolute inset-0 [mask-image:linear-gradient(180deg,transparent,#000_50%,transparent)] bg-[url(/hero/clouds.webp)] bg-cover bg-bottom opacity-65 mix-blend-screen dark:opacity-12" />
    </div>
  )
}
