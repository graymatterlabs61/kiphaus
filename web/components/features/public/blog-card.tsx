import Image from "next/image"
import Link from "next/link"
import type { BlogPost } from "@/lib/mock-data"
import { cn } from "@/lib/utils"

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

/** `featured` is the lead story: a full-width photo with the text split under it. */
export function BlogCard({
  post,
  featured,
}: {
  post: BlogPost
  featured?: boolean
}) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={cn(
        "group grid content-start gap-5",
        featured && "gap-7"
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-[10px] bg-muted",
          featured ? "aspect-[4/3] min-[641px]:aspect-[2.1/1]" : "aspect-[3/2]"
        )}
      >
        <Image
          src={post.image}
          alt=""
          fill
          preload={featured}
          className="object-cover transition-transform duration-[1.2s] ease-reveal group-hover:scale-[1.05]"
          sizes={
            featured
              ? "92vw"
              : "(min-width: 641px) 42vw, 92vw"
          }
        />
      </div>
      <div
        className={cn(
          featured &&
            "grid items-end gap-x-[clamp(28px,5vw,80px)] gap-y-4 min-[801px]:grid-cols-[1.35fr_1fr]"
        )}
      >
        <h2
          className={cn(
            "font-perfectly-nineties-regular text-balance underline-offset-4 group-hover:underline",
            featured
              ? "text-[clamp(32px,4.3vw,64px)] leading-[1.04] tracking-[-0.02em]"
              : "text-[clamp(24px,2.3vw,33px)] leading-[1.14]"
          )}
        >
          {post.title}
        </h2>
        <div className={cn(!featured && "mt-3")}>
          <p className="max-w-[54ch] text-[16px] leading-relaxed text-muted-foreground">
            {post.excerpt}
          </p>
          <p className="mt-3 text-[14px] text-muted-foreground">
            {formatDate(post.publishedAt)}, {post.readMinutes} min read
          </p>
        </div>
      </div>
    </Link>
  )
}
