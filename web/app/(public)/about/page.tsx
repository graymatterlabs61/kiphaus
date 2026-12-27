import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { SiteHeader } from "@/components/layout/header"
import { SiteFooter } from "@/components/layout/footer"
import { PageHero } from "@/components/features/public/page-hero"
import { VerificationLevels } from "@/components/features/public/verification-levels"
import { CtaBanner } from "@/components/features/public/cta-banner"
import { StatementRows } from "@/components/features/public/statement-rows"
import { fetchProperties } from "@/lib/api"

export const metadata: Metadata = {
  title: "About: India's Verified Stay Marketplace",
  description:
    "Why we built a homestay marketplace on verification and flat host fees instead of commissions and hidden charges. Meet Kiphaus.",
}

const PRINCIPLES = [
  {
    title: "Verification is the hero",
    description:
      "Trust badges and verification level carry as much visual weight as the photos — never buried in fine print.",
  },
  {
    title: "Direct-to-host, always",
    description:
      "Every conversation happens on WhatsApp with the real host — never a faceless platform inbox standing in between.",
  },
  {
    title: "Transparent pricing everywhere",
    description:
      "The price shown at search is the price at booking. No fee reveal, no surprise total at the last step.",
  },
]

export default async function AboutPage() {
  const homes = (await fetchProperties({ city: "Gurugram", sort: "rating" }))
    .filter((home) => home.image)
    .slice(0, 3)

  return (
    <>
      <SiteHeader />
      <main className="relative isolate">
        <PageHero
          title="A marketplace built to be trusted with a deposit"
          description="Kiphaus is India's verified marketplace for homestays, villas, and unique stays — replacing the commission-heavy, trust-poor OTA model with direct host-to-guest bookings and pricing you can actually trust."
        />

        {homes.length === 3 && (
          <section aria-label="Homes on Kiphaus" className="gutter">
            <ul className="grid grid-cols-2 gap-x-[clamp(12px,1.6vw,24px)] gap-y-7 min-[801px]:grid-cols-[1.55fr_1fr_1fr]">
              {homes.map((home, index) => (
                <li key={home.id} className={index === 0 ? "max-[800px]:col-span-2" : undefined}>
                  <Link href={`/rooms/${home.id}`} className="group block">
                    <div className="relative h-[clamp(200px,31vw,500px)] overflow-hidden rounded-[10px] bg-muted">
                      <Image
                        src={home.image!}
                        alt=""
                        fill
                        preload={index === 0}
                        sizes={index === 0 ? "(max-width: 800px) 92vw, 36vw" : "(max-width: 800px) 45vw, 23vw"}
                        className="object-cover transition-transform duration-[1.2s] ease-reveal group-hover:scale-[1.04]"
                      />
                    </div>
                    <p className="mt-3 text-[15px] font-semibold underline-offset-4 group-hover:underline">
                      {home.title}
                    </p>
                    <p className="text-[14px] text-muted-foreground">{home.city}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="gutter py-[clamp(80px,10vw,152px)]">
          <h2 className="max-w-[24ch] font-perfectly-nineties-regular text-[clamp(32px,4.3vw,64px)] leading-[1.06] tracking-[-0.02em] text-balance">
            Booking a home you&rsquo;ve never seen shouldn&rsquo;t be a gamble
          </h2>
          <div className="mt-[clamp(32px,4vw,60px)] grid gap-x-[clamp(28px,5vw,80px)] gap-y-6 text-[17px] leading-relaxed text-muted-foreground min-[801px]:grid-cols-2">
            <p>
              Guests today are burned by hidden fees that inflate a ₹4,000 listing to ₹6,000–7,000 by checkout,
              fake listings, inconsistent quality, and last-minute cancellations. Kiphaus exists to fix that: find
              a stay you can trust before you pay, at the price actually shown, and reach a real host directly.
            </p>
            <p>
              Hosts pay a flat annual subscription instead of a 10–20% per-booking commission, so growing direct
              bookings actually pays off. From a first-time homestay owner to a multi-property villa manager, the
              platform is built for the full spectrum — not just the tech-savvy.
            </p>
          </div>
        </section>

        <StatementRows items={PRINCIPLES} />

        <VerificationLevels />

        <CtaBanner
          title="See it for yourself"
          description="Browse verified stays with transparent pricing, or list your property and keep what you earn."
          primaryHref="/s"
          primaryLabel="Search stays"
          secondaryHref="/host"
          secondaryLabel="Become a host"
        />
      </main>
      <SiteFooter />
    </>
  )
}
