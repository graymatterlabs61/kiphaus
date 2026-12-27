import Image from "next/image"
import Link from "next/link"
import { LogoMark } from "@/components/shared/logo"
import { FadeIn } from "@/components/motion/fade-in"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-2">
      <div className="hidden p-4 lg:sticky lg:top-0 lg:block lg:h-svh">
        <FadeIn
          inView={false}
          className="relative isolate h-full overflow-hidden rounded-[26px]"
        >
          {/* The house from the verification scene. */}
          <Image
            src="/hero/villa.webp"
            alt=""
            fill
            preload
            sizes="80vw"
            className="object-cover object-[38%_50%]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(64,40,52,.82),rgba(74,48,58,.6)_28%,transparent_56%)]" />
          <div className="absolute inset-x-[-10%] -bottom-[8%] h-[36%] [mask-image:linear-gradient(180deg,transparent,#000_60%)] bg-[url(/hero/clouds.webp)] bg-cover bg-bottom mix-blend-screen" />
          <div className="absolute inset-x-0 top-0 p-10 text-white xl:p-14">
            <p className="max-w-[14ch] font-perfectly-nineties-regular text-[clamp(36px,3.6vw,56px)] leading-[1.08]">
              Verified in person, not just in photos.
            </p>
            <p className="mt-5 max-w-[42ch] text-[16px] leading-relaxed text-white/90">
              Kiphaus verifies homestays, villas and unique stays across India
              before they reach you.
            </p>
          </div>
        </FadeIn>
      </div>
      <div className="flex flex-col justify-center px-6 py-4 lg:p-8 xl:p-12">
        <div className="mx-auto w-full max-w-[440px] py-4">
          <Link
            href="/"
            className="mx-auto mb-6 flex w-fit items-center gap-2.5 text-[26px] leading-none font-light"
          >
            <LogoMark className="h-auto w-7" />
            Kiphaus
          </Link>
          <FadeIn inView={false} delay={0.1}>
            {children}
          </FadeIn>
        </div>
      </div>
    </div>
  )
}
