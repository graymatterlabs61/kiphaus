import type { Metadata } from "next"
import { ListingWizard } from "@/components/features/host/listing-wizard"

export const metadata: Metadata = { title: "Add a property" }

export default function HostPropertyNewPage() {
  return <ListingWizard doneHref="/host/properties" />
}
