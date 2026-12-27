import { SiteHeader } from "@/components/layout/header"
import { SiteFooter } from "@/components/layout/footer"
import { SkyBand } from "@/components/shared/sky-band"
import { StaySearch } from "@/components/features/guest/stay-search"
import {
  SearchFilters,
  SortSelect,
} from "@/components/features/guest/search-filters"
import { SearchResults } from "@/components/features/guest/search-results"
import { EmptyState } from "@/components/features/guest/empty-state"
import { searchHomes } from "@/lib/api"
import { PROPERTY_TYPES, type SearchParams, type VerificationLevel } from "@/types"

type RawParams = Record<string, string | string[] | undefined>

/** Links get edited and shared, so anything that isn't a real value is dropped. */
function parseSearchParams(raw: RawParams): SearchParams {
  const get = (key: string) => {
    const value = raw[key]
    return (Array.isArray(value) ? value[0] : value) || undefined
  }
  const number = (key: string) => {
    const value = Number(get(key))
    return Number.isFinite(value) && value > 0 ? value : undefined
  }
  const date = (key: string) => get(key)?.match(/^\d{4}-\d{2}-\d{2}$/)?.[0]
  const level = number("verification")
  return {
    city: get("city"),
    type: PROPERTY_TYPES.find((type) => type === get("type")),
    guests: number("guests"),
    checkIn: date("checkin"),
    checkOut: date("checkout"),
    priceMin: number("priceMin"),
    priceMax: number("priceMax"),
    bedrooms: number("bedrooms"),
    beds: number("beds"),
    bathrooms: number("bathrooms"),
    pets: get("pets") === "1",
    verification:
      level && level <= 4 ? (Math.floor(level) as VerificationLevel) : undefined,
    sort: get("sort") as SearchParams["sort"],
  }
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<RawParams>
}) {
  const params = parseSearchParams(await searchParams)
  const homes = await searchHomes(params)
  const filters = [
    params.type,
    params.priceMin,
    params.priceMax,
    params.bedrooms,
    params.beds,
    params.bathrooms,
    params.pets,
    params.verification,
  ].filter(Boolean).length

  return (
    <>
      <SiteHeader />
      <main className="group/search relative isolate pb-24">
        <SkyBand />
        <div className="gutter relative z-30 pt-7 pb-3">
          <StaySearch inline />
        </div>
        <SearchFilters count={filters} />
        {homes.length === 0 ? (
          <div className="gutter pt-6">
            <EmptyState city={params.city} />
          </div>
        ) : (
          <div className="pt-4">
            <SearchResults homes={homes}>
              <div className="mb-5 flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-3">
                <h1 className="font-perfectly-nineties-regular text-[clamp(26px,2.3vw,34px)] leading-[1.12]">
                  {homes.length} {homes.length === 1 ? "home" : "homes"}
                  {params.city ? ` in ${params.city}` : ""}
                </h1>
                <SortSelect />
              </div>
            </SearchResults>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  )
}
