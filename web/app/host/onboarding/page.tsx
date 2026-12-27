import type { Metadata } from "next"
import { ListingWizard } from "@/components/features/host/listing-wizard"

export const metadata: Metadata = { title: "List your place" }

export default function HostOnboardingPage() {
  return <ListingWizard doneHref="/host/verification" />
}
