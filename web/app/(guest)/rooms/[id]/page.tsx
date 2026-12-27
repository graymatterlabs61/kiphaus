import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronRight } from "lucide-react"
import { SiteHeader } from "@/components/layout/header"
import { SiteFooter } from "@/components/layout/footer"
import { DotCursor } from "@/components/shared/dot-cursor"
import { PropertyGallery } from "@/components/features/guest/property-gallery"
import { BookingCard } from "@/components/features/guest/booking-card"
import { AmenitiesModal } from "@/components/features/guest/amenities-modal"
import { ChecksDone } from "@/components/features/guest/checks-done"
import { StaysGrid } from "@/components/features/guest/stays-grid"
import { Stars } from "@/components/features/guest/stars"
import { getAmenityIcon } from "@/lib/amenity-icons"
import { PropertyMap } from "@/components/features/guest/property-map"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { fetchProperties, fetchPropertyById } from "@/lib/api"
import { HostCard } from "@/components/features/guest/host-card"
import type { Review } from "@/types"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const property = await fetchPropertyById(id)
  if (!property) return {}
  const title = `${property.title} — Verified ${property.propertyType} in ${property.city}`
  return {
    title,
    description: `Book ${property.title} in ${property.city} direct from the host. Verification Level ${property.verificationLevel}, sleeps ${property.guests}, ₹${property.pricePerNight.toLocaleString("en-IN")}/night all-in. Reserve now.`,
    openGraph: {
      title,
      description: `Verified ${property.propertyType.toLowerCase()} in ${property.city}, ${property.region}. Sleeps ${property.guests}, ₹${property.pricePerNight.toLocaleString("en-IN")}/night — the price shown is the price paid.`,
      images: property.image ? [property.image] : undefined,
    },
  }
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const property = await fetchPropertyById(id)
  if (!property) notFound()

  const similar = (await fetchProperties({ city: property.city }))
    .filter((candidate) => candidate.id !== property.id)
    .slice(0, 4)

  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/s", label: "Type of places to stay" },
    {
      href: `/s?type=${encodeURIComponent(property.propertyType)}`,
      label: `${property.propertyType}s`,
    },
  ]
  const place =
    property.region && property.region !== property.city
      ? `${property.city}, ${property.region}`
      : property.city

  return (
    <>
      <DotCursor />
      <SiteHeader />
      <main className="relative bg-[linear-gradient(180deg,var(--card)_calc(100%-260px),var(--background))]">
        <div className="absolute inset-x-0 top-0 h-[290px] bg-peach" />
        <div className="relative px-[clamp(20px,9.5vw,170px)] pt-6 pb-24">
          <nav aria-label="Breadcrumb" className="mb-6 text-[12.5px]">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {crumbs.map(({ href, label }) => (
                <li key={href} className="flex items-center gap-2">
                  <Link
                    href={href}
                    className="hover:underline hover:underline-offset-4"
                  >
                    {label}
                  </Link>
                  <ChevronRight
                    className="size-3 opacity-60"
                    aria-hidden="true"
                  />
                </li>
              ))}
              <li aria-current="page" className="text-muted-foreground">
                {property.title}, {property.city}
              </li>
            </ol>
          </nav>

          <div className="grid items-start gap-x-[clamp(28px,4vw,60px)] gap-y-10 min-[1001px]:grid-cols-[1.18fr_1fr]">
            <PropertyGallery property={property} />

            <div>
              <div className="rise-in [--i:0]">
                <h1 className="font-perfectly-nineties-regular text-[clamp(30px,2.65vw,38px)] leading-[1.12] text-foreground">
                  {property.title}
                </h1>
                <p className="mt-3 flex items-center gap-2 text-[14px] text-muted-foreground">
                  Hosted by
                  <Avatar className="size-5">
                    {property.host.photo && (
                      <AvatarImage src={property.host.photo} alt="" />
                    )}
                    <AvatarFallback className="text-[10px]">
                      {property.hostName.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-semibold text-foreground">
                    {property.hostName}
                  </span>
                </p>
              </div>

              <div className="mt-7 rise-in [--i:1]">
                <h2 className="font-perfectly-nineties-regular text-[22px] text-foreground">
                  About {property.title}
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed whitespace-pre-line text-muted-foreground">
                  {property.description}
                </p>
                <p className="mt-3 text-[15px] font-medium text-foreground">
                  Sleeps {property.guests}, {property.beds}{" "}
                  {property.beds === 1 ? "bed" : "beds"},{" "}
                  {property.cancellationPolicy.toLowerCase()} cancellation
                </p>
              </div>

              {/* z-10: the date picker opens over the blocks below */}
              <div className="relative z-10 mt-7 rise-in [--i:2]">
                <BookingCard property={property} />
              </div>

              <div className="mt-8 flex rise-in flex-wrap items-center gap-x-5 gap-y-3 border-y border-border py-5 [--i:3]">
                {property.reviewCount > 0 ? (
                  <>
                    <p className="flex items-center gap-2">
                      <span className="text-[20px] font-semibold">
                        {property.rating.toFixed(1)}
                      </span>
                      <span className="text-[14px] text-muted-foreground">
                        ({property.reviewCount}{" "}
                        {property.reviewCount === 1 ? "review" : "reviews"})
                      </span>
                      <Stars
                        rating={property.rating}
                        className="text-[13px] text-heart"
                      />
                    </p>
                    <div className="flex -space-x-3">
                      {property.reviews.slice(0, 3).map((review) => (
                        <Avatar
                          key={review.id}
                          className="size-[38px] border-2 border-card"
                          title={review.author}
                        >
                          <AvatarFallback className="text-[14px] font-semibold text-foreground">
                            {review.author.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-[15px] text-muted-foreground">
                    No reviews yet
                  </p>
                )}
                {/* Reviews are written from a completed trip, so this goes to Trips. */}
                <Link
                  href="/trips"
                  className="ml-auto rounded-[20px] border-[1.4px] border-foreground px-5 py-1.5 text-[14px] font-medium transition-colors duration-300 hover:bg-foreground hover:text-background"
                >
                  Rate Now
                </Link>
              </div>

              {property.amenities.length > 0 && (
                <div className="mt-8 rise-in [--i:4]">
                  <h2 className="font-perfectly-nineties-regular text-[22px] text-foreground">
                    Amenities
                  </h2>
                  <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 min-[480px]:grid-cols-3">
                    {property.amenities.slice(0, 6).map((amenity) => {
                      const Icon = getAmenityIcon(amenity)
                      return (
                        <li
                          key={amenity.name}
                          className="flex items-center gap-3 text-[14.5px]"
                        >
                          <Icon
                            className="size-6 shrink-0"
                            strokeWidth={1.25}
                          />
                          {amenity.name}
                        </li>
                      )
                    })}
                  </ul>
                  {property.amenities.length > 6 && (
                    <AmenitiesModal amenities={property.amenities} />
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="mt-[clamp(72px,8vw,120px)]">
            <ChecksDone level={property.verificationLevel} />
          </div>

          {/* Reviews */}
          {property.reviews.length > 0 && (
            <div className="mt-[clamp(72px,8vw,120px)]">
              <h2 className="mb-8 font-perfectly-nineties-regular text-[clamp(28px,2.9vw,42px)] leading-[1.08] tracking-[-0.01em] text-foreground">
                What guests say
              </h2>
              <Reviews
                reviews={property.reviews.slice(0, 4)}
                hostName={property.hostName}
              />
              {property.reviews.length > 4 && (
                <details className="group mt-10">
                  <summary className="inline-flex h-12 cursor-pointer list-none items-center rounded-full border border-foreground/40 px-6 text-[16px] font-semibold transition-colors group-open:hidden hover:bg-foreground hover:text-background [&::-webkit-details-marker]:hidden">
                    Show {property.reviews.length - 4} more{" "}
                    {property.reviews.length === 5 ? "review" : "reviews"}
                  </summary>
                  <Reviews
                    reviews={property.reviews.slice(4)}
                    hostName={property.hostName}
                  />
                </details>
              )}
            </div>
          )}

          {/* Map / Location */}
          <div className="mt-[clamp(72px,8vw,120px)]">
            <h2 className="mb-6 font-perfectly-nineties-regular text-[clamp(28px,2.9vw,42px)] leading-[1.08] tracking-[-0.01em] text-foreground">
              Where you&rsquo;ll be
            </h2>
            <p className="mb-6 text-muted-foreground">{place}, India</p>
            {property.lat || property.lng ? (
              <>
                <PropertyMap
                  lat={property.lat}
                  lng={property.lng}
                  label={place}
                />
                <p className="mt-6 font-semibold text-ink-black">
                  The circle shows the area, not the exact address.
                </p>
              </>
            ) : (
              <p>The host hasn&rsquo;t put this home on the map yet.</p>
            )}
          </div>

          {/* Host Details */}
          <div className="mt-[clamp(72px,8vw,120px)]">
            <HostCard host={property.host} />
          </div>

          {/* Things to know */}
          <div className="mt-[clamp(72px,8vw,120px)]">
            <h2 className="mb-6 font-perfectly-nineties-regular text-[clamp(28px,2.9vw,42px)] leading-[1.08] tracking-[-0.01em] text-foreground">
              Things to know
            </h2>
            <div className="grid gap-x-16 gap-y-10 text-[16px] leading-relaxed min-[801px]:grid-cols-2">
              {property.houseRules.length > 0 && (
                <div className="border-t border-foreground/15 pt-5">
                  <h3 className="mb-3 text-[17px] font-semibold">
                    House rules
                  </h3>
                  <ul className="space-y-2 text-muted-foreground">
                    {property.houseRules.map((rule) => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="border-t border-foreground/15 pt-5">
                <h3 className="mb-3 text-[17px] font-semibold">
                  {property.cancellationPolicy} cancellation
                </h3>
                {/* Same rule as Booking.calculate_refund in the API. */}
                <p className="max-w-[52ch] text-muted-foreground">
                  Cancel 7 days or more before check-in for a full refund, or 3
                  to 6 days before for half. After that there is no refund.
                </p>
              </div>
            </div>
          </div>

          {similar.length > 0 && (
            <section className="mt-[clamp(72px,8vw,120px)]">
              <h2 className="mb-7 font-perfectly-nineties-regular text-[clamp(28px,2.9vw,42px)] leading-[1.08] tracking-[-0.01em] text-foreground">
                Similar Places to Stay
              </h2>
              <StaysGrid properties={similar} />
            </section>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}

function Reviews({
  reviews,
  hostName,
}: {
  reviews: Review[]
  hostName: string
}) {
  return (
    <ul className="grid gap-x-16 gap-y-10 min-[801px]:grid-cols-2">
      {reviews.map((review) => (
        <li key={review.id} className="border-t border-foreground/15 pt-6">
          <p className="text-[18px] leading-relaxed">{review.text}</p>
          <p className="mt-4 text-[15px]">
            <span className="font-semibold">{review.author}</span>{" "}
            <span className="text-muted-foreground">{review.date}</span>
          </p>
          {review.hostReply && (
            <div className="mt-4 rounded-[14px] bg-muted px-5 py-4 text-[15px] leading-relaxed">
              <p className="font-semibold">{hostName} replied</p>
              <p className="mt-1">{review.hostReply}</p>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
