import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { SiteHeader } from "@/components/layout/header"
import { SiteFooter } from "@/components/layout/footer"
import { BlogCard } from "@/components/features/public/blog-card"
import { SkyBand } from "@/components/shared/sky-band"
import { blogPosts } from "@/lib/mock-data"
import { FadeIn } from "@/components/motion/fade-in"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = blogPosts.find((candidate) => candidate.slug === slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      images: [post.image],
    },
  }
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = blogPosts.find((candidate) => candidate.slug === slug)
  if (!post) notFound()

  return (
    <>
      <SiteHeader />
      <main className="gutter relative isolate pt-10 pb-[clamp(80px,10vw,152px)]">
        <SkyBand />
        <FadeIn inView={false}>
          <Link
            href="/blog"
            className="-ml-1 inline-flex min-h-11 items-center gap-1 text-[15px] font-semibold underline-offset-4 hover:underline"
          >
            <ChevronLeft className="size-4" />
            All journal entries
          </Link>
          <h1 className="mt-6 max-w-[17ch] font-perfectly-nineties-regular text-[clamp(38px,5.6vw,88px)] leading-none tracking-[-0.025em] text-balance">
            {post.title}
          </h1>
          <div className="relative mt-[clamp(32px,4vw,60px)] aspect-[4/3] overflow-hidden rounded-[10px] bg-muted min-[641px]:aspect-[2.1/1]">
            <Image src={post.image} alt="" fill preload className="object-cover" sizes="92vw" />
          </div>
          <div className="mt-[clamp(28px,3.4vw,50px)] grid gap-x-[clamp(28px,5vw,80px)] gap-y-5 min-[801px]:grid-cols-[1fr_2.4fr]">
            <p className="text-[15px] leading-relaxed text-muted-foreground">
              {post.category}
              <br />
              {formatDate(post.publishedAt)}, {post.readMinutes} min read
            </p>
            <p className="max-w-[56ch] text-[clamp(20px,1.7vw,24px)] leading-relaxed">{post.excerpt}</p>
          </div>
        </FadeIn>

        <section aria-labelledby="more" className="mt-[clamp(80px,10vw,152px)]">
          <h2
            id="more"
            className="mb-8 font-perfectly-nineties-regular text-[clamp(28px,2.9vw,42px)] leading-[1.08] tracking-[-0.01em]"
          >
            More from the journal
          </h2>
          <div className="grid gap-x-[clamp(20px,4vw,60px)] gap-y-12 min-[641px]:grid-cols-2">
            {blogPosts
              .filter((other) => other.slug !== post.slug)
              .slice(0, 2)
              .map((other) => (
                <BlogCard key={other.slug} post={other} />
              ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
