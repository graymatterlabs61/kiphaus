"use client"

import { useEffect, useState } from "react"
import { HostShell } from "@/components/features/host/host-shell"
import { SubscriptionPlanCard, SUBSCRIPTION_PLANS } from "@/components/features/host/subscription-plan-card"
import { fetchMySubscription, type HostSubscription } from "@/lib/api"
import { StaggerList, StaggerItem } from "@/components/motion/stagger-list"

export default function HostSubscriptionPage() {
  const [subscription, setSubscription] = useState<HostSubscription | null | undefined>(undefined)

  function reload() {
    fetchMySubscription()
      .then(setSubscription)
      .catch(() => setSubscription(null))
  }

  useEffect(reload, [])

  const renewalDate = subscription?.currentPeriodEnd
    ? new Date(subscription.currentPeriodEnd).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
    : null

  return (
    <HostShell>
      <h1 className="font-perfectly-nineties-regular text-[clamp(36px,4.3vw,64px)] leading-[1.04] tracking-[-0.02em]">Subscription</h1>
      <p className="mt-2 max-w-xl text-body-sm text-smoke tracking-body-sm">
        Kiphaus doesn&rsquo;t take a cut of your bookings — this annual subscription is the only fee. Billed via
        UPI/Razorpay, separate from any guest payment.
      </p>

      <div className="mt-9 border-y border-foreground/15 py-6">
        <p className="text-body-sm text-smoke tracking-body-sm">Current plan</p>
        <p className="mt-1 text-[21px] font-semibold">
          {subscription === undefined
            ? "Loading…"
            : !subscription || subscription.status !== "active"
              ? "No active plan yet"
              : `${subscription.plan === "premium" ? "Premium" : "Basic"}, renews ${renewalDate}`}
        </p>
      </div>

      <StaggerList inView={false} className="mt-10 grid gap-6 sm:grid-cols-2">
        {SUBSCRIPTION_PLANS.map((plan) => (
          <StaggerItem key={plan.id}>
            <SubscriptionPlanCard
              plan={plan}
              isCurrent={subscription?.status === "active" && plan.id === subscription.plan}
              onSubscribed={reload}
            />
          </StaggerItem>
        ))}
      </StaggerList>
    </HostShell>
  )
}
