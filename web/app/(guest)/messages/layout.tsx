"use client"

import { usePathname } from "next/navigation"
import { SiteHeader } from "@/components/layout/header"
import { ConversationList } from "@/components/features/chat/conversation-list"
import { cn } from "@/lib/utils"

export default function MessagesLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isThreadView = pathname !== "/messages"

  return (
    <>
      <SiteHeader />
      <main className="gutter h-[calc(100svh-74px)] bg-[linear-gradient(180deg,var(--peach),var(--background)_60%)] py-6">
        <div className="surface flex h-full overflow-hidden rounded-[18px]">
        <aside
          className={cn(
            "w-full shrink-0 flex-col border-r border-border md:flex md:max-w-sm",
            isThreadView ? "hidden" : "flex"
          )}
        >
          <ConversationList basePath="/messages" />
        </aside>
        <section className={cn("min-w-0 flex-1 flex-col", isThreadView ? "flex" : "hidden md:flex")}>
          {children}
        </section>
        </div>
      </main>
    </>
  )
}
