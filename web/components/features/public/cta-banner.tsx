import { Button } from "@/components/ui/button"

/** Closing line of a page: one large statement, then what to do about it. */
export function CtaBanner({
  title,
  description,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}: {
  title: string
  description: string
  primaryHref: string
  primaryLabel: string
  secondaryHref?: string
  secondaryLabel?: string
}) {
  return (
    <section className="gutter flex flex-wrap items-end justify-between gap-x-16 gap-y-9 py-[clamp(88px,11vw,168px)]">
      <h2 className="max-w-[15ch] font-perfectly-nineties-regular text-[clamp(38px,5vw,74px)] leading-[1.02] tracking-[-0.02em] text-balance">
        {title}
      </h2>
      <div className="w-full max-w-[430px]">
        <p className="text-[17px] leading-relaxed text-muted-foreground">
          {description}
        </p>
        <div className="mt-7 flex flex-col gap-3 min-[480px]:flex-row">
          <Button
            className="h-[50px] px-8 text-[16px] font-semibold"
            render={<a href={primaryHref} />}
            nativeButton={false}
          >
            {primaryLabel}
          </Button>
          {secondaryHref && (
            <Button
              variant="outline"
              className="h-[50px] border-foreground px-8 text-[16px] font-semibold"
              render={<a href={secondaryHref} />}
              nativeButton={false}
            >
              {secondaryLabel}
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}
