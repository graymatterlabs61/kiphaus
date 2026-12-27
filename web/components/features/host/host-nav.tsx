"use client"

import Link from "next/link"
import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { href: "/host/dashboard", label: "Dashboard" },
  { href: "/host/properties", label: "Properties" },
  { href: "/host/messages", label: "Messages" },
  { href: "/host/verification", label: "Verification" },
  { href: "/host/subscription", label: "Subscription" },
]

export function HostNav() {
  const pathname = usePathname()
  const activeRef = useRef<HTMLAnchorElement>(null)

  // On phones the row scrolls, so bring the current tab into view.
  useEffect(() => {
    activeRef.current?.scrollIntoView({ inline: "center", block: "nearest" })
  }, [pathname])

  return (
    <nav aria-label="Host navigation" className="-mx-4 flex gap-1 overflow-x-auto [scrollbar-width:none]">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
        return (
          <Link
            key={item.href}
            ref={active ? activeRef : undefined}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-[14.5px] font-medium transition-colors",
              active ? "bg-primary text-primary-foreground" : "hover:bg-foreground/8"
            )}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
