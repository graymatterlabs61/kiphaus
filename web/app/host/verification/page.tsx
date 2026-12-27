"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { HostShell } from "@/components/features/host/host-shell"
import { VerificationTracker } from "@/components/features/host/verification-tracker"
import { Fog } from "@/components/shared/fog"
import { fetchMyVerificationSteps, submitVerificationLevel, type VerificationStep } from "@/lib/api"
import { FOG_AT_LEVEL } from "@/lib/verification"

export default function HostVerificationPage() {
  const [steps, setSteps] = useState<VerificationStep[] | null>(null)
  const [submittingLevel, setSubmittingLevel] = useState<number | null>(null)

  function reload() {
    fetchMyVerificationSteps()
      .then(setSteps)
      .catch(() => setSteps([]))
  }

  useEffect(reload, [])

  async function handleResubmit(level: number) {
    setSubmittingLevel(level)
    try {
      await submitVerificationLevel(level)
      reload()
    } finally {
      setSubmittingLevel(null)
    }
  }

  const approvedCount = steps?.filter((step) => step.status === "approved").length ?? 0

  return (
    <HostShell>
      <div className="grid gap-x-[clamp(28px,4vw,64px)] gap-y-10 min-[1001px]:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="font-perfectly-nineties-regular text-[clamp(36px,4.3vw,64px)] leading-[1.04] tracking-[-0.02em]">
            {steps ? `${approvedCount} of 4 checks done` : "Verification"}
          </h1>
          <p className="mt-4 mb-9 max-w-[48ch] text-[17px] leading-relaxed text-muted-foreground">
            Guests see these on every listing you have. Each one you pass clears a little more of the fog around
            your home.
          </p>
          {!steps ? (
            <p className="text-muted-foreground">Loading…</p>
          ) : (
            <VerificationTracker steps={steps} onResubmit={handleResubmit} isSubmitting={submittingLevel} />
          )}
        </div>

        <div
          aria-hidden="true"
          className="relative h-[clamp(260px,64vw,420px)] overflow-hidden rounded-[26px] bg-peach min-[1001px]:h-full min-[1001px]:min-h-[560px]"
        >
          <div className="absolute inset-px overflow-hidden rounded-[25px]">
            <Image
              src="/hero/villa.webp"
              alt=""
              fill
              preload
              sizes="(max-width: 1000px) 90vw, 40vw"
              className="origin-top scale-[1.12] -translate-y-[calc((1-var(--fog,1))*7%)] object-cover object-[42%_50%]"
            />
          </div>
          <Fog cover={FOG_AT_LEVEL[approvedCount]} className="inset-0" />
        </div>
      </div>
    </HostShell>
  )
}
