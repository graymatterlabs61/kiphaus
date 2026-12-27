import { Mail, MessageCircle } from "lucide-react"
import { SiteHeader } from "@/components/layout/header"
import { SiteFooter } from "@/components/layout/footer"
import { PageHero } from "@/components/features/public/page-hero"
import { ContactForm } from "@/components/features/public/contact-form"

const CONTACT_OPTIONS = [
  {
    icon: MessageCircle,
    title: "Guest support",
    description: "Questions about a stay or booking",
    href: "https://wa.me/919876500000",
    label: "Message on WhatsApp",
  },
  {
    icon: MessageCircle,
    title: "Host support",
    description: "Onboarding, verification, or subscriptions",
    href: "https://wa.me/919876500001",
    label: "Message on WhatsApp",
  },
  {
    icon: Mail,
    title: "Press & media",
    description: "Interview and partnership requests",
    href: "mailto:press@kiphaus.com",
    label: "press@kiphaus.com",
  },
]

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main className="relative isolate">
        <PageHero
          title="Talk to a real person"
          description="No support ticket queue — reach the right team directly."
        />

        <section className="gutter grid items-start gap-x-[clamp(28px,5vw,80px)] gap-y-12 pb-24 min-[1001px]:grid-cols-[1fr_1.18fr]">
          <ul className="border-b border-foreground/15">
            {CONTACT_OPTIONS.map(
              ({ icon: Icon, title, description, href, label }) => (
                <li key={title} className="border-t border-foreground/15">
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start justify-between gap-6 py-7"
                  >
                    <div>
                      <h2 className="font-perfectly-nineties-regular text-[clamp(25px,2.4vw,34px)] leading-tight">
                        {title}
                      </h2>
                      <p className="mt-1.5 text-[16px] text-muted-foreground">
                        {description}
                      </p>
                      <p className="mt-4 text-[16px] font-semibold underline-offset-4 group-hover:underline">
                        {label}
                      </p>
                    </div>
                    <Icon
                      className="mt-1 size-7 shrink-0"
                      strokeWidth={1.25}
                      aria-hidden="true"
                    />
                  </a>
                </li>
              )
            )}
          </ul>

          <div className="surface rounded-[26px] p-[clamp(24px,3vw,44px)]">
            <h2 className="font-perfectly-nineties-regular text-[28px] leading-tight">
              Send a message
            </h2>
            <p className="mt-2 mb-8 text-[15px] text-muted-foreground">
              For anything that isn&rsquo;t urgent — we reply within one
              business day.
            </p>
            <ContactForm />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
