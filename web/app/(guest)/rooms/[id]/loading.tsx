import { SiteHeader } from "@/components/layout/header"
import { Skeleton } from "@/components/ui/skeleton"
import { FlightPhoto } from "@/components/features/guest/flight-photo"

/** Same frame as the page, so a card photo can start flying to its final place
 * before the listing's data arrives. */
export default function PropertyDetailLoading() {
  return (
    <>
      <SiteHeader />
      {/* Two screens tall, like the page: any shorter and Next takes the skeleton
          as already in view and keeps the previous page's scroll position. */}
      <main className="relative min-h-[200vh] bg-card">
        <div className="absolute inset-x-0 top-0 h-[290px] bg-peach" />
        <div className="relative px-[clamp(20px,9.5vw,170px)] pt-6 pb-24">
          {/* one line of 12.5px breadcrumb plus its margin */}
          <div className="mb-6 h-[19px]" />
          <div className="grid items-start gap-x-[clamp(28px,4vw,60px)] gap-y-10 min-[1001px]:grid-cols-[1.18fr_1fr]">
            <FlightPhoto className="aspect-[512/445] overflow-hidden rounded-[10px] bg-muted" />
            <div className="space-y-5">
              <Skeleton className="h-10 w-2/3" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-80 w-full rounded-[18px]" />
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
