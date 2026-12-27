import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { DotCursor } from "@/components/shared/dot-cursor"
import { HeroSection } from "@/components/features/guest/hero-section"
import { StaysGrid } from "@/components/features/guest/stays-grid"
import { CtaBanner } from "@/components/features/public/cta-banner"
import { VerificationLevels } from "@/components/features/public/verification-levels"
import { fetchProperties } from "@/lib/api"
import { SUBSCRIPTION_PLANS } from "@/lib/subscription-plans"

export const metadata: Metadata = {
  title: { absolute: "Verified Homestays & Villas in India | Kiphaus" },
  description:
    "Book verified homestays and villas across India at the price you actually see. No hidden fees, direct host contact, four-level verification. Explore now.",
}

export default async function LandingPage() {
  const stays = (
    await fetchProperties({ city: "Gurugram", sort: "rating" })
  ).slice(0, 8)

  return (
    <div className="light relative overflow-x-clip bg-[linear-gradient(180deg,#f7d9c6_115vh,#fbe7da_175vh,#fdf0e7_100%)] text-foreground">
      <DotCursor />
      <Header variant="floating" />
      <main>
        <HeroSection />

        <section
          id="stays"
          className="relative z-10 -mt-[17vh] scroll-mt-24 px-[clamp(20px,9.5vw,170px)] pb-28 max-[640px]:-mt-[8vh]"
        >
          <div className="mb-7 flex items-center justify-between gap-4">
            {/* "Recomended" is spelled this way in the design brief. */}
            <h2 className="font-perfectly-nineties-regular text-[clamp(26px,2.45vw,36px)] leading-tight">
              Recomended Places to Stay
            </h2>
            <Link
              href="/s?city=Gurugram"
              className="shrink-0 rounded-[20px] border-[1.4px] border-foreground px-5 py-1.5 text-[14px] font-medium transition-colors duration-300 hover:bg-foreground hover:text-white"
            >
              See All
            </Link>
          </div>

          {stays.length > 0 ? (
            <StaysGrid properties={stays} />
          ) : (
            <p className="rounded-[12px] bg-white/60 px-6 py-16 text-center text-muted-foreground">
              Stays couldn&rsquo;t be loaded right now. Refresh the page, or{" "}
              <Link
                href="/s"
                className="font-semibold text-foreground underline underline-offset-4"
              >
                search all stays
              </Link>
              .
            </p>
          )}
        </section>

        <VerificationLevels pinned />

        <CtaBanner
          title="Your home could be the next one we check"
          description={`Listing costs ₹${SUBSCRIPTION_PLANS[0].price.toLocaleString("en-IN")} a year, with no commission on your bookings.`}
          primaryHref="/host"
          primaryLabel="Become a host"
        />
      </main>

      <Footer />
    </div>
  )
}
