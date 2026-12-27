/** What we stand for, one wide row each: the claim, then what it means. */
export function StatementRows({
  items,
}: {
  items: { title: string; description: string }[]
}) {
  return (
    <dl className="gutter pt-4 pb-[clamp(72px,9vw,136px)]">
      {items.map(({ title, description }) => (
        <div
          key={title}
          className="grid gap-x-[clamp(28px,5vw,80px)] gap-y-3 border-t border-foreground/15 py-[clamp(28px,3.4vw,50px)] min-[801px]:grid-cols-[1.2fr_1fr]"
        >
          <dt className="font-perfectly-nineties-regular text-[clamp(27px,3vw,44px)] leading-[1.08] tracking-[-0.01em] text-balance">
            {title}
          </dt>
          <dd className="max-w-[52ch] text-[17px] leading-relaxed text-muted-foreground">
            {description}
          </dd>
        </div>
      ))}
    </dl>
  )
}
