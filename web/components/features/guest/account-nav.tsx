"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { href: "/trips", label: "Trips" },
  { href: "/wishlists", label: "Wishlists" },
  { href: "/messages", label: "Messages" },
  { href: "/account", label: "Account" },
]

export function AccountNav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Account navigation"
      className="flex gap-1 overflow-x-auto pb-2 [scrollbar-width:none] md:w-56 md:gap-2 md:shrink-0 md:flex-col md:overflow-visible md:pb-0"
    >
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full px-3 py-2.5 text-[14px] font-medium transition-colors md:shrink md:px-4 md:text-[15px]",
              active
                ? "bg-primary text-primary-foreground"
                : "hover:bg-foreground/8"
            )}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
