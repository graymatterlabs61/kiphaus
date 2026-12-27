import { SiteHeader } from "@/components/layout/header"
import { SkyBand } from "@/components/shared/sky-band"
import { Skeleton } from "@/components/ui/skeleton"

/** Same frame as the results page, so nothing jumps when they arrive. */
export default function SearchLoading() {
  return (
    <>
      <SiteHeader />
      <main className="gutter relative isolate pt-7 pb-24">
        <SkyBand />
        <Skeleton className="h-[142px] w-full max-w-[900px] rounded-[26px] bg-card/70 min-[641px]:h-[90px]" />
        <div className="mt-3 flex h-16 items-center gap-2 overflow-hidden">
          {[104, 110, 74, 100, 136, 128, 150].map((width) => (
            <Skeleton
              key={width}
              className="h-11 shrink-0 rounded-full bg-card/70"
              style={{ width }}
            />
          ))}
        </div>
        <div className="mt-4 grid gap-x-[clamp(24px,2.6vw,40px)] min-[1001px]:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
          <div>
            <Skeleton className="mb-5 h-11 w-56 bg-card/70" />
            <div className="grid grid-cols-2 gap-[clamp(14px,1.6vw,24px)]">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton
                  key={index}
                  className="aspect-[203/268] h-auto rounded-[12px] bg-card/70"
                />
              ))}
            </div>
          </div>
          <Skeleton className="hidden h-[calc(100svh-174px)] rounded-[26px] bg-card/70 min-[1001px]:block" />
        </div>
      </main>
    </>
  )
}
