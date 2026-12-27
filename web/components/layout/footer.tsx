import Link from "next/link"

const COLUMNS = [
  {
    title: "Stay",
    links: [
      { href: "/s", label: "All stays" },
      { href: "/s?city=Gurugram", label: "Gurugram" },
      { href: "/wishlists", label: "Wishlists" },
      { href: "/trips", label: "Trips" },
    ],
  },
  {
    title: "Host",
    links: [
      { href: "/host", label: "Become a host" },
      { href: "/host#pricing", label: "Pricing" },
      { href: "/host/dashboard", label: "Host dashboard" },
    ],
  },
  {
    title: "Kiphaus",
    links: [
      { href: "/about", label: "About" },
      { href: "/blog", label: "Journal" },
      { href: "/contact", label: "Contact us" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/policy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/cookies", label: "Cookies" },
    ],
  },
]

/** The hero's sky after dark: same clouds, same giant title, sun gone down. */
export function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-[linear-gradient(180deg,var(--background),#f0c0aa_18%,#b98489_36%,#6b4858_54%,#33242c_72%)] text-white dark:bg-[linear-gradient(180deg,var(--background),#4a333d_36%,#33242c_72%)]">
      <div className="relative pt-[clamp(70px,9vw,150px)]">
        <p
          aria-hidden="true"
          className="bg-[linear-gradient(180deg,rgba(255,255,255,.97),rgba(255,255,255,.8)_36%,rgba(255,255,255,.1))] bg-clip-text text-center text-[19.4vw] leading-[0.86] font-bold text-transparent uppercase select-none"
        >
          Kiphaus
        </p>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[-4%] -bottom-[14%] h-[78%] [mask-image:linear-gradient(180deg,transparent,#000_45%,#000_70%,transparent)] bg-[url(/hero/clouds.webp)] bg-cover bg-bottom opacity-60 mix-blend-screen dark:opacity-25"
        />
      </div>

      <div className="gutter relative pt-[clamp(40px,5vw,72px)] pb-9">
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
          <p className="max-w-[20ch] font-perfectly-nineties-regular text-[clamp(28px,2.9vw,42px)] leading-[1.12] text-balance">
            Discover unique stays. No hidden fees.
          </p>
          <Link
            href="/s"
            className="rounded-full bg-white px-7 py-3 text-[15px] font-semibold text-[#1d1a1c] transition-colors duration-300 hover:bg-[#f7d9c6]"
          >
            Explore stays
          </Link>
        </div>

        <nav
          aria-label="Footer"
          className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-white/15 pt-10 min-[801px]:grid-cols-4"
        >
          {COLUMNS.map(({ title, links }) => (
            <div key={title}>
              <h2 className="text-[15px] font-semibold">{title}</h2>
              <ul className="mt-4 space-y-2.5 text-[15px] text-white/75">
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="transition-colors hover:text-white"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <p className="mt-12 text-[13px] text-white/65">
          © {new Date().getFullYear()} Kiphaus. Every listing checked, every
          price final upfront.
        </p>
      </div>
    </footer>
  )
}

export { Footer as SiteFooter }
