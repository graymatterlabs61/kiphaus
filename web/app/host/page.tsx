import type { Metadata } from "next"
import { SiteHeader } from "@/components/layout/header"
import { SiteFooter } from "@/components/layout/footer"
import { SkyBand } from "@/components/shared/sky-band"
import { StatementRows } from "@/components/features/public/statement-rows"
import { VerificationLevels } from "@/components/features/public/verification-levels"
import { CtaBanner } from "@/components/features/public/cta-banner"
import { CommissionCalculator } from "@/components/features/host/commission-calculator"
import { SubscriptionPlanCard } from "@/components/features/host/subscription-plan-card"
import { SUBSCRIPTION_PLANS } from "@/lib/subscription-plans"

export const metadata: Metadata = {
  title: "List Your Property, Zero Commission",
  description:
    "List your homestay or villa on Kiphaus and keep every rupee guests pay. Flat annual fee, zero per-booking commission, hands-on onboarding. Start hosting.",
  openGraph: {
    title: "Stop paying commission on your own property",
    description:
      "Kiphaus hosts pay one flat annual fee and keep everything guests pay. Verification, onboarding, and GST help included.",
  },
  twitter: {
    title: "Host on Kiphaus — zero commission",
    description:
      "Flat annual fee. Every booking rupee stays yours. India's verified homestay marketplace is host-first.",
  },
}

const VALUE_PROPS = [
  {
    title: "Zero commission",
    description: "Pay one flat annual subscription — keep everything a guest pays you, direct bookings included.",
  },
  {
    title: "WhatsApp-native",
    description: "Guest inquiries land straight in your WhatsApp — no platform inbox to check separately.",
  },
  {
    title: "Verification does the selling",
    description: "Get verified once and your listing carries that trust into every search result and share.",
  },
]

export default function HostLandingPage() {
  return (
    <>
      <SiteHeader />
      <main className="relative isolate">
        <section className="gutter grid items-center gap-x-[clamp(36px,6vw,110px)] gap-y-12 pt-[clamp(44px,5vw,84px)] pb-[clamp(72px,8vw,128px)] min-[1001px]:grid-cols-[1.15fr_1fr]">
          <SkyBand />
          <div>
            <h1 className="max-w-[13ch] font-perfectly-nineties-regular text-[clamp(42px,5.6vw,88px)] leading-none tracking-[-0.025em] text-balance">
              Host on a platform that&rsquo;s on your side
            </h1>
            <p className="mt-7 max-w-[46ch] text-[17px] leading-relaxed text-muted-foreground">
              No per-booking commission, no opaque ranking algorithm, no gatekeeping between you and your guest.
              List once, get verified, keep what you earn.
            </p>
            <div className="mt-9 flex flex-col gap-3 min-[480px]:flex-row">
              <a
                href="/host/onboarding"
                className="inline-flex h-[50px] items-center justify-center rounded-full bg-primary px-8 text-body font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Get started
              </a>
              <a
                href="#pricing"
                className="inline-flex h-[50px] items-center justify-center rounded-full border-[1.4px] border-foreground px-8 text-body font-semibold transition-colors duration-300 hover:bg-foreground hover:text-background"
              >
                See pricing
              </a>
            </div>
          </div>
          <CommissionCalculator yearlyFee={SUBSCRIPTION_PLANS[0].price} />
        </section>

        <StatementRows items={VALUE_PROPS} />

        <VerificationLevels />

        <section id="pricing" className="gutter grid scroll-mt-24 items-start gap-x-[clamp(28px,5vw,80px)] gap-y-10 pt-[clamp(80px,10vw,152px)] min-[1001px]:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="font-perfectly-nineties-regular text-[clamp(32px,3.7vw,56px)] leading-[1.04] tracking-[-0.02em] text-balance">
              One flat price, no surprises
            </h2>
            <p className="mt-4 text-[17px] leading-relaxed text-muted-foreground">
              An annual subscription instead of a per-booking cut — the more you host, the more it pays off.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {SUBSCRIPTION_PLANS.map((plan) => (
              <SubscriptionPlanCard key={plan.id} plan={plan} />
            ))}
          </div>
        </section>

        <CtaBanner
          title="Ready to list your first property?"
          description="Registration takes about ten minutes. Verification starts the moment you submit."
          primaryHref="/host/onboarding"
          primaryLabel="Start hosting"
          secondaryHref="/contact"
          secondaryLabel="Talk to us first"
        />
      </main>
      <SiteFooter />
    </>
  )
}
