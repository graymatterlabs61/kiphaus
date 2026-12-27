"use client"

import Link from "next/link"
import type { ReactNode } from "react"
import { FadeIn } from "@/components/motion/fade-in"
import { LogoMark } from "@/components/shared/logo"
import { HostNav } from "@/components/features/host/host-nav"
import { useAuth } from "@/hooks"

export function HostShell({ children }: { children: ReactNode }) {
  const { user } = useAuth()

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="border-b border-foreground/8 bg-peach">
        <div className="gutter flex h-[74px] items-center justify-between gap-4">
          <div className="flex items-center">
            <Link
              href="/host/dashboard"
              className="flex items-center gap-2.5 text-[26px] leading-none font-light"
            >
              <LogoMark className="h-auto w-7" />
              Kiphaus
            </Link>
            <span className="mx-7 hidden h-[42px] w-px bg-current opacity-45 min-[641px]:block" />
            <span className="hidden text-[12.5px] min-[641px]:block">
              Hosts
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/s"
              className="text-[14px] whitespace-nowrap underline-offset-4 hover:underline"
            >
              <span className="min-[641px]:hidden">Guest view</span>
              <span className="hidden min-[641px]:inline">
                Switch to guest view
              </span>
            </Link>
            <div className="flex size-9 items-center justify-center rounded-full bg-foreground text-[14px] font-semibold text-background">
              {user?.full_name.charAt(0) ?? "…"}
            </div>
          </div>
        </div>
        <div className="gutter pb-3">
          <HostNav />
        </div>
      </header>

      <main className="gutter w-full flex-1 pt-12 pb-20">
        <FadeIn inView={false}>{children}</FadeIn>
      </main>

      <footer className="border-t border-border py-6">
        <p className="gutter text-[13px] text-muted-foreground">
          © {new Date().getFullYear()} Kiphaus. Zero commission, every stay.
        </p>
      </footer>
    </div>
  )
}
