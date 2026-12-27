"use client"

import Link from "next/link"
import { useAuth } from "@/hooks"
import { Button } from "@/components/ui/button"
import { WhatsAppGateModal } from "./whatsapp-gate-modal"

/** Logged-out guests see the login gate; logged-in guests go straight to the real
 * booking-confirmation page (real price preview + booking creation live there). */
export function ReserveButton({ propertyId }: { propertyId: string }) {
  const { user } = useAuth()
  // Ink on orange: white would be 2.3:1.
  const className = "h-12 w-full rounded-full bg-book text-[16px] font-semibold text-[#1d1a1c] transition-colors hover:bg-[#ffa630]"

  if (user) {
    return (
      <Button className={className} render={<Link href={`/rooms/${propertyId}/book`} />} nativeButton={false}>
        Book Now
      </Button>
    )
  }

  return (
    <WhatsAppGateModal variant="contact" triggerRender={<Button className={className} />}>
      Book Now
    </WhatsAppGateModal>
  )
}
