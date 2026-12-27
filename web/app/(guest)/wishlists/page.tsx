"use client"

import { useEffect, useState } from "react"
import { SiteHeader } from "@/components/layout/header"
import { SiteFooter } from "@/components/layout/footer"
import { SkyBand } from "@/components/shared/sky-band"
import { AccountNav } from "@/components/features/guest/account-nav"
import { PropertyCard } from "@/components/features/guest/property-card"
import { FadeIn } from "@/components/motion/fade-in"
import { StaggerList, StaggerItem } from "@/components/motion/stagger-list"
import { Button } from "@/components/ui/button"
import { fetchSavedProperties } from "@/lib/api"
import type { Property } from "@/types"

export default function GuestWishlistsPage() {
  const [saved, setSaved] = useState<Property[] | null>(null)

  useEffect(() => {
    fetchSavedProperties().then(setSaved).catch(() => setSaved([]))
  }, [])

  return (
    <>
      <SiteHeader />
      <main className="gutter relative isolate pt-12 pb-24">
        <SkyBand />
        <h1 className="font-perfectly-nineties-regular text-[clamp(36px,4.3vw,64px)] leading-[1.04] tracking-[-0.02em]">Wishlists</h1>

        <div className="mt-8 flex flex-col gap-10 md:flex-row">
          <AccountNav />

          <div className="min-w-0 flex-1">
            {saved === null ? (
              <p className="text-body-sm text-smoke tracking-body-sm">Loading…</p>
            ) : saved.length === 0 ? (
              <FadeIn inView={false} className="flex flex-col items-center gap-4 surface rounded-2xl px-6 py-20 text-center">
                <p className="max-w-sm text-body text-ink-black leading-body tracking-body">
                  No saved stays yet. Tap the heart on any listing to save it here.
                </p>
                <Button className="rounded-full h-[50px] px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold" render={<a href="/s" />} nativeButton={false}>
                  Search stays
                </Button>
              </FadeIn>
            ) : (
              <StaggerList inView={false} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {saved.map((property) => (
                  <StaggerItem key={property.id}>
                    <PropertyCard property={property} />
                  </StaggerItem>
                ))}
              </StaggerList>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
