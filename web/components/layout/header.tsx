"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ChevronDown,
  Globe,
  Laptop,
  Menu,
  Moon,
  Sun,
  UserRound,
} from "lucide-react"
import { useTheme } from "next-themes"
import { LogoMark } from "@/components/shared/logo"
import { useAuth } from "@/hooks"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "system", label: "System", icon: Laptop },
  { value: "dark", label: "Dark", icon: Moon },
] as const

const NAV_LINKS = [
  { href: "/s?city=Gurugram", label: "Homestays" },
  { href: "/blog", label: "Journal" },
  { href: "/contact", label: "Contact Us" },
]

/** `floating` is the landing page: clear over the hero, solid once scrolled. */
export function Header({
  variant = "solid",
}: {
  variant?: "solid" | "floating"
}) {
  const [mounted, setMounted] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { theme, setTheme } = useTheme()
  const { user, logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
  }, [])

  const floating = variant === "floating"
  const solid = !floating || scrolled

  useEffect(() => {
    if (!floating) return
    const update = () => setScrolled(window.scrollY > window.innerHeight * 0.3)
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [floating])

  const handleLogout = async () => {
    await logout()
    router.push("/")
  }

  return (
    <header
      className={cn(
        "inset-x-0 top-0 z-40 h-[74px] w-full border-b transition-[background-color,color,border-color] duration-500",
        floating ? "fixed" : "sticky",
        solid
          ? "border-foreground/8 bg-peach/86 text-foreground backdrop-blur-[14px]"
          : "border-white/28 text-white/92"
      )}
    >
      <div className="grid h-full grid-cols-[1fr_auto] items-center px-[clamp(20px,9.5vw,170px)] min-[1001px]:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[26px] leading-none font-light"
          >
            <LogoMark className="h-auto w-7" />
            Kiphaus
          </Link>
          <span className="mx-7 hidden h-[42px] w-px bg-current opacity-45 min-[641px]:block" />
          <DropdownMenu>
            <DropdownMenuTrigger className="hidden items-center gap-1 text-[12.5px] outline-offset-4 min-[641px]:flex">
              Visitors
              <ChevronDown className="size-3" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-40 p-2">
              <DropdownMenuItem render={<Link href="/" />}>
                Visitors
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/host" />}>
                Hosts
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <nav
          aria-label="Main"
          className="hidden gap-11 text-[14.5px] min-[1001px]:flex"
        >
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="relative py-1 after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-400 after:ease-reveal hover:after:origin-left hover:after:scale-x-100"
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-end gap-5">
          <Link
            href="/host"
            className="hidden text-[14px] whitespace-nowrap min-[1001px]:block"
          >
            Become a host
          </Link>
          <Link href="/s" aria-label="Browse all stays">
            <Globe className="size-5" strokeWidth={1.25} />
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Menu"
              className="flex items-center gap-2.5 rounded-[9px] border-[1.5px] border-current py-1.5 pr-1.5 pl-2.5 outline-offset-4"
            >
              <Menu className="size-4" strokeWidth={1.75} />
              {user ? (
                <Avatar className="size-[22px]">
                  {user.avatar && (
                    <AvatarImage src={user.avatar} alt={user.full_name} />
                  )}
                  <AvatarFallback className="bg-foreground text-[11px] font-semibold text-background">
                    {user.full_name?.[0]?.toUpperCase() ?? "?"}
                  </AvatarFallback>
                </Avatar>
              ) : (
                <span
                  className={cn(
                    "flex size-[22px] items-center justify-center overflow-hidden rounded-full bg-current"
                  )}
                >
                  <UserRound
                    className={cn(
                      "mt-1 size-4 fill-current",
                      solid ? "text-peach" : "text-[#8d6a70]"
                    )}
                    strokeWidth={1.5}
                  />
                </span>
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 p-4">
              {user ? (
                <>
                  <DropdownMenuItem render={<Link href="/wishlists" />}>
                    Wishlists
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/trips" />}>
                    Trips
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/messages" />}>
                    Messages
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/account" />}>
                    Account
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem render={<Link href="/contact" />}>
                    Help Centre
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem render={<Link href="/host" />}>
                    Kiphaus your home
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem render={<Link href="/login" />}>
                    Log in
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/signup" />}>
                    Sign up
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem render={<Link href="/host" />}>
                    Kiphaus your home
                  </DropdownMenuItem>
                </>
              )}

              <DropdownMenuGroup className="min-[1001px]:hidden">
                <DropdownMenuSeparator />
                {NAV_LINKS.map(({ href, label }) => (
                  <DropdownMenuItem key={href} render={<Link href={href} />}>
                    {label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>

              {/* The landing page is always sunset, so the switch would look broken there. */}
              {!floating && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Theme</DropdownMenuLabel>
                    <div className="px-2 pb-2">
                      {mounted && (
                        <ToggleGroup
                          value={theme ? [theme] : ["system"]}
                          onValueChange={(values) => {
                            if (values[0]) setTheme(values[0])
                          }}
                          variant="outline"
                          size="sm"
                          className="w-full"
                        >
                          {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
                            <ToggleGroupItem
                              key={value}
                              value={value}
                              aria-label={label}
                              className="flex-1"
                            >
                              <Icon className="size-4" />
                            </ToggleGroupItem>
                          ))}
                        </ToggleGroup>
                      )}
                    </div>
                  </DropdownMenuGroup>
                </>
              )}

              {user && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    Log out
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}

export { Header as SiteHeader }
