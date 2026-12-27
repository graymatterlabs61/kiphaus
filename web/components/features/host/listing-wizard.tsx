"use client"

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type SubmitEvent,
} from "react"
import dynamic from "next/dynamic"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  BedDouble,
  BedSingle,
  Building2,
  Cigarette,
  House,
  ImagePlus,
  LampDesk,
  MapPin,
  PartyPopper,
  PawPrint,
  TentTree,
  TreePalm,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react"
import { MotionConfig, motion } from "motion/react"
import { Stepper } from "@/components/features/guest/stepper"
import { ListingPreview } from "@/components/features/host/listing-preview"
import { PillRadio } from "@/components/features/host/pill-radio"
import { firstError } from "@/components/features/host/property-form"
import { Fog } from "@/components/shared/fog"
import { LogoMark } from "@/components/shared/logo"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/hooks"
import { getAmenityIcon } from "@/lib/amenity-icons"
import {
  HOST_CANCELLATION_POLICIES,
  HOST_PROPERTY_TYPES,
  createProperty,
  deletePropertyPhoto,
  fetchAmenities,
  updateProperty,
  uploadPropertyPhoto,
  type Amenity,
  type PropertyDraft,
  type PropertyPhoto,
} from "@/lib/api"
import type { AuthUser } from "@/lib/auth"
import { cn } from "@/lib/utils"

const PinMap = dynamic(() => import("./pin-map"), {
  ssr: false,
  loading: () => (
    <div className="h-[clamp(320px,46svh,460px)] rounded-[26px] bg-muted" />
  ),
})

/** Each part opens with a screen of its own, then asks one thing at a time. */
const PARTS = [
  ["part1", "you", "type", "address", "pin", "basics"],
  ["part2", "amenities", "story"],
  ["part3", "price", "rules", "stay", "photos"],
] as const
const STEPS = PARTS.flat()
type Step = (typeof PARTS)[number][number]

/** Fog left over the house on each part's opening screen. */
const PART_FOG = [0.86, 0.5, 0.2]

const COPY: Record<Step, { title: string; hint: string }> = {
  part1: {
    title: "Tell us about your place",
    hint: "What kind of home it is, where to find it, and how many people it sleeps.",
  },
  part2: {
    title: "Help it stand out",
    hint: "Tick what guests can use, then give it a name and a description in your own words.",
  },
  part3: {
    title: "Set your price and finish",
    hint: "Your price, your rules and your check-in times. We save the listing, and you add photos last.",
  },
  you: {
    title: "First, who’s hosting?",
    hint: "Guests see your photo and a few words about you before they book.",
  },
  type: {
    title: "What kind of place is it?",
    hint: "Pick the closest one. You can change it later.",
  },
  address: {
    title: "Where is it?",
    hint: "We match this address to your papers when we verify the home.",
  },
  pin: {
    title: "Put the pin on your home",
    hint: "On the site, guests see the area and not the exact spot.",
  },
  basics: {
    title: "How many people can stay?",
    hint: "Count the beds guests can really sleep in.",
  },
  amenities: {
    title: "What can guests use?",
    hint: "Tick only what’s there and working today.",
  },
  story: {
    title: "Give it a name and a few lines",
    hint: "Say what you’d tell a friend who was coming to stay.",
  },
  price: {
    title: "What does one night cost?",
    hint: "At checkout, guests also pay your cleaning fee and a service fee to Kiphaus.",
  },
  rules: {
    title: "Any house rules?",
    hint: "Leave a box empty if it isn’t allowed.",
  },
  stay: {
    title: "When can guests come and go?",
    hint: "This is the last question. Your listing is saved as a draft after it.",
  },
  photos: {
    title: "Now show them around",
    hint: "Your listing is saved. Add photos here, or later from Properties. It needs at least one before you can publish.",
  },
}

const TYPE_ICON: Record<string, LucideIcon> = {
  apartment: Building2,
  house: House,
  villa: TreePalm,
  studio: LampDesk,
  cabin: TentTree,
  hotel_room: BedDouble,
  hostel: BedSingle,
  other: MapPin,
}

const EMPTY_DRAFT: PropertyDraft = {
  title: "",
  description: "",
  propertyType: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  country: "India",
  postalCode: "",
  lat: null,
  lng: null,
  maxGuests: 2,
  bedrooms: 1,
  beds: 1,
  bathrooms: 1,
  pricePerNight: 0,
  cleaningFee: 0,
  minNights: 1,
  maxNights: 365,
  checkInTime: "15:00",
  checkOutTime: "11:00",
  houseRules: "",
  allowsPets: false,
  allowsSmoking: false,
  allowsParties: false,
  cancellationPolicy: "moderate",
  amenityIds: [],
}

const fieldClass =
  "h-[56px] rounded-[14px] border-input bg-card px-4 text-body md:text-body"
const areaClass =
  "min-h-[128px] rounded-[14px] border-input bg-card px-4 py-3.5 text-body md:text-body"

/** One question per screen, with the listing taking shape beside it. */
export function ListingWizard({ doneHref }: { doneHref: string }) {
  const { user, isLoading } = useAuth()
  // Answers are kept per person, so nothing can be read before we know who it is.
  if (!user && isLoading)
    return <div className="min-h-svh bg-background" aria-busy="true" />
  if (!user)
    return (
      <main className="gutter flex min-h-svh flex-col items-center justify-center bg-background text-center">
        <h1 className="font-perfectly-nineties-regular text-[clamp(34px,3.9vw,58px)] leading-[1.04] tracking-[-0.02em] text-balance">
          Log in to list your place
        </h1>
        <p className="mt-4 max-w-[42ch] text-[17px] leading-relaxed text-balance text-muted-foreground">
          We couldn&rsquo;t open your account. Answers you saved in this browser
          will still be here after you log in.
        </p>
        <Button
          className="mt-8 h-12 px-7 text-[16px] font-semibold"
          render={<Link href="/login" />}
          nativeButton={false}
        >
          Log in
        </Button>
      </main>
    )
  return <Wizard key={user.id} user={user} doneHref={doneHref} />
}

function readSaved(key: string): { draft: PropertyDraft; step: Step } | null {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null")
    if (!saved || !STEPS.includes(saved.step)) return null
    return { step: saved.step, draft: { ...EMPTY_DRAFT, ...saved.draft } }
  } catch {
    return null
  }
}

function Wizard({ user, doneHref }: { user: AuthUser; doneHref: string }) {
  const { becomeHost, updateAvatar, updateProfile } = useAuth()
  const router = useRouter()
  const isHost = user.role === "host"
  const profileDone = isHost && Boolean(user.bio && user.avatar)
  const storageKey = `kiphaus:listing-draft:${user.id}`

  const [saved] = useState(() => readSaved(storageKey))
  const [draft, setDraft] = useState(saved?.draft ?? EMPTY_DRAFT)
  const [step, setStep] = useState<Step>(
    profileDone ? (saved?.step ?? "part1") : "part1"
  )
  const [direction, setDirection] = useState(1)
  const [phone, setPhone] = useState(user.phone)
  const [bio, setBio] = useState(user.bio)
  const [avatar, setAvatar] = useState<{ file: File; url: string } | null>(null)
  const [amenities, setAmenities] = useState<Amenity[] | null>(null)
  const [listingId, setListingId] = useState<string | null>(null)
  const [photos, setPhotos] = useState<PropertyPhoto[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const index = STEPS.indexOf(step)
  const part = PARTS.findIndex((steps) =>
    (steps as readonly Step[]).includes(step)
  )
  const isOpening = step === PARTS[part][0]
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    fetchAmenities()
      .then(setAmenities)
      .catch(() => setAmenities([]))
  }, [])

  // Until the listing exists on the server, answers live in this browser.
  useEffect(() => {
    if (listingId || step === "part1" || step === "you") return
    localStorage.setItem(storageKey, JSON.stringify({ draft, step }))
  }, [draft, step, listingId, storageKey])

  function set<K extends keyof PropertyDraft>(key: K, value: PropertyDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function go(by: 1 | -1) {
    setError(null)
    setDirection(by)
    const next = STEPS[index + by]
    setStep(next === "you" && profileDone ? STEPS[index + by * 2] : next)
    scrollTo(0, 0)
    // After the new question renders, so screen readers announce it.
    requestAnimationFrame(() =>
      headingRef.current?.focus({ preventScroll: true })
    )
  }

  async function handleNext(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step === "photos") return router.push(doneHref)
    if (step === "pin" && draft.lat === null)
      return setError("Drag the map until the pin is on your home.")
    setBusy(true)
    setError(null)
    try {
      if (step === "you") {
        if (avatar) await updateAvatar(avatar.file)
        // become-host only stores these for someone who isn't a host yet.
        await (isHost ? updateProfile : becomeHost)({ phone, bio })
      }
      if (step === "stay") {
        if (listingId) await updateProperty(listingId, draft)
        else {
          setListingId((await createProperty(draft)).id)
          localStorage.removeItem(storageKey)
        }
      }
      go(1)
    } catch (err) {
      setError(firstError(err))
    } finally {
      setBusy(false)
    }
  }

  async function addPhotos(files: File[]) {
    if (!listingId) return
    setBusy(true)
    setError(null)
    try {
      for (const file of files) {
        const photo = await uploadPropertyPhoto(listingId, file)
        setPhotos((current) => [...current, photo])
      }
    } catch (err) {
      setError(firstError(err))
    } finally {
      setBusy(false)
    }
  }

  async function removePhoto(id: string) {
    setError(null)
    try {
      await deletePropertyPhoto(id)
      setPhotos((current) => current.filter((photo) => photo.id !== id))
    } catch (err) {
      setError(firstError(err))
    }
  }

  const questions: Partial<Record<Step, ReactNode>> = {
    you: (
      <div className="space-y-6 text-left">
        <label className="mx-auto flex w-fit cursor-pointer flex-col items-center gap-3 rounded-[18px] p-2 text-[15px] font-semibold underline-offset-4 has-focus-visible:ring-3 has-focus-visible:ring-ring/50 hover:underline">
          <span className="relative flex size-28 items-center justify-center overflow-hidden rounded-full bg-muted">
            {avatar || user.avatar ? (
              // A local preview has a blob: URL, which next/image can't load.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatar?.url ?? user.avatar!}
                alt=""
                className="size-full object-cover"
              />
            ) : (
              <UserRound className="size-12 opacity-50" strokeWidth={1} />
            )}
          </span>
          {avatar || user.avatar ? "Change photo" : "Add your photo"}
          <input
            type="file"
            accept="image/*"
            required={!user.avatar && !avatar}
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) setAvatar({ file, url: URL.createObjectURL(file) })
            }}
          />
        </label>
        <Field label="WhatsApp number" htmlFor="host-phone">
          <Input
            id="host-phone"
            type="tel"
            autoComplete="tel"
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+91 98000 00137"
            className={fieldClass}
          />
        </Field>
        <Field label="About you" htmlFor="host-bio">
          <Textarea
            id="host-bio"
            rows={3}
            required
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            placeholder="Longtime Gurugram resident, happy to help with local recommendations"
            className={areaClass}
          />
        </Field>
      </div>
    ),

    type: (
      <fieldset className="grid grid-cols-2 gap-3 min-[480px]:grid-cols-3">
        <legend className="sr-only">{COPY.type.title}</legend>
        {HOST_PROPERTY_TYPES.map(({ value, label }) => (
          <Tile
            key={value}
            icon={TYPE_ICON[value] ?? House}
            type="radio"
            name="propertyType"
            required
            checked={draft.propertyType === value}
            onChange={() => set("propertyType", value)}
          >
            {label}
          </Tile>
        ))}
      </fieldset>
    ),

    address: (
      <div className="grid grid-cols-2 gap-4 text-left">
        <Field label="Street address" htmlFor="address1" className="col-span-2">
          <Input
            id="address1"
            required
            maxLength={255}
            autoComplete="address-line1"
            value={draft.addressLine1}
            onChange={(event) => set("addressLine1", event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field
          label="Flat, floor or landmark (optional)"
          htmlFor="address2"
          className="col-span-2"
        >
          <Input
            id="address2"
            maxLength={255}
            autoComplete="address-line2"
            value={draft.addressLine2}
            onChange={(event) => set("addressLine2", event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="City" htmlFor="city">
          <Input
            id="city"
            required
            maxLength={100}
            autoComplete="address-level2"
            value={draft.city}
            onChange={(event) => set("city", event.target.value)}
            placeholder="Gurugram"
            className={fieldClass}
          />
        </Field>
        <Field label="State" htmlFor="state">
          <Input
            id="state"
            required
            maxLength={100}
            autoComplete="address-level1"
            value={draft.state}
            onChange={(event) => set("state", event.target.value)}
            placeholder="Haryana"
            className={fieldClass}
          />
        </Field>
        <Field label="PIN code" htmlFor="postal">
          <Input
            id="postal"
            required
            maxLength={20}
            inputMode="numeric"
            autoComplete="postal-code"
            value={draft.postalCode}
            onChange={(event) => set("postalCode", event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Country" htmlFor="country">
          <Input
            id="country"
            required
            maxLength={100}
            autoComplete="country-name"
            value={draft.country}
            onChange={(event) => set("country", event.target.value)}
            className={fieldClass}
          />
        </Field>
      </div>
    ),

    pin: (
      <div className="text-left">
        <PinMap
          lat={draft.lat}
          lng={draft.lng}
          address={[
            draft.addressLine1,
            draft.city,
            `${draft.state} ${draft.postalCode}`,
          ].join(", ")}
          onChange={(lat, lng) => {
            setError(null)
            setDraft((current) => ({ ...current, lat, lng }))
          }}
        />
      </div>
    ),

    basics: (
      <dl className="text-left">
        {(
          [
            ["Guests", "maxGuests", 1],
            ["Bedrooms", "bedrooms", 0],
            ["Beds", "beds", 1],
            ["Bathrooms", "bathrooms", 1],
          ] as const
        ).map(([label, key, min]) => (
          <div
            key={key}
            className="flex min-h-[76px] items-center justify-between border-b border-foreground/15 text-[19px]"
          >
            <dt>{label}</dt>
            <dd>
              <Stepper
                label={label.toLowerCase()}
                value={draft[key]}
                min={min}
                max={50}
                onChange={(value) => set(key, value)}
              />
            </dd>
          </div>
        ))}
      </dl>
    ),

    amenities:
      amenities?.length === 0 ? (
        <p className="text-muted-foreground">
          The list couldn&rsquo;t be loaded. Carry on and add these later from
          Properties.
        </p>
      ) : (
        <fieldset className="grid grid-cols-2 gap-3 min-[480px]:grid-cols-3">
          <legend className="sr-only">{COPY.amenities.title}</legend>
          {amenities?.map((amenity) => (
            <Tile
              key={amenity.id}
              icon={getAmenityIcon(amenity)}
              type="checkbox"
              checked={draft.amenityIds.includes(amenity.id)}
              onChange={(event) =>
                set(
                  "amenityIds",
                  event.target.checked
                    ? [...draft.amenityIds, amenity.id]
                    : draft.amenityIds.filter((id) => id !== amenity.id)
                )
              }
            >
              {amenity.name}
            </Tile>
          ))}
        </fieldset>
      ),

    story: (
      <div className="space-y-5 text-left">
        <Field label="Name of the place" htmlFor="title">
          <Input
            id="title"
            required
            maxLength={200}
            value={draft.title}
            onChange={(event) => set("title", event.target.value)}
            placeholder="Aravali Ridge Studio with Terrace"
            className={fieldClass}
          />
        </Field>
        <Field label="Description" htmlFor="description">
          <Textarea
            id="description"
            rows={6}
            required
            value={draft.description}
            onChange={(event) => set("description", event.target.value)}
            placeholder="The terrace faces west, so come home before sunset."
            className={areaClass}
          />
        </Field>
      </div>
    ),

    price: (
      <div>
        <label className="flex cursor-text items-baseline justify-center text-[clamp(64px,8.4vw,124px)] leading-none font-semibold tracking-[-0.03em] tabular-nums">
          <span className="sr-only">Price for one night, in rupees</span>
          <span aria-hidden="true">₹</span>
          <input
            type="number"
            inputMode="numeric"
            required
            min={1}
            max={999999}
            value={draft.pricePerNight || ""}
            onChange={(event) =>
              set("pricePerNight", Number(event.target.value))
            }
            placeholder="0"
            style={{
              width: `${String(draft.pricePerNight || 0).length + 0.15}ch`,
            }}
            className="appearance-none rounded-[14px] bg-transparent [appearance:textfield] outline-none placeholder:text-foreground/25 [&::-webkit-inner-spin-button]:appearance-none"
          />
        </label>
        <Field
          label="Cleaning fee, once per stay (₹)"
          htmlFor="cleaning-fee"
          className="mx-auto mt-12 max-w-[280px] text-left"
        >
          <Input
            id="cleaning-fee"
            type="number"
            inputMode="numeric"
            min={0}
            max={99999}
            value={draft.cleaningFee || ""}
            onChange={(event) => set("cleaningFee", Number(event.target.value))}
            placeholder="0"
            className={fieldClass}
          />
        </Field>
      </div>
    ),

    rules: (
      <div className="space-y-6 text-left">
        <fieldset className="grid grid-cols-3 gap-3">
          <legend className="sr-only">Allowed in the home</legend>
          {(
            [
              ["Pets", "allowsPets", PawPrint],
              ["Smoking", "allowsSmoking", Cigarette],
              ["Parties", "allowsParties", PartyPopper],
            ] as const
          ).map(([label, key, icon]) => (
            <Tile
              key={key}
              icon={icon}
              type="checkbox"
              checked={draft[key]}
              onChange={(event) => set(key, event.target.checked)}
            >
              {label}
            </Tile>
          ))}
        </fieldset>
        <Field label="Anything else, one rule a line" htmlFor="house-rules">
          <Textarea
            id="house-rules"
            rows={4}
            value={draft.houseRules}
            onChange={(event) => set("houseRules", event.target.value)}
            placeholder={"Quiet after 10 PM\nShoes off indoors"}
            className={areaClass}
          />
        </Field>
      </div>
    ),

    stay: (
      <div className="space-y-6 text-left">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Check-in from" htmlFor="check-in">
            <Input
              id="check-in"
              type="time"
              required
              value={draft.checkInTime}
              onChange={(event) => set("checkInTime", event.target.value)}
              className={fieldClass}
            />
          </Field>
          <Field label="Check-out by" htmlFor="check-out">
            <Input
              id="check-out"
              type="time"
              required
              value={draft.checkOutTime}
              onChange={(event) => set("checkOutTime", event.target.value)}
              className={fieldClass}
            />
          </Field>
          <Field label="Shortest stay (nights)" htmlFor="min-nights">
            <Input
              id="min-nights"
              type="number"
              required
              min={1}
              max={draft.maxNights || 365}
              value={draft.minNights || ""}
              onChange={(event) => set("minNights", Number(event.target.value))}
              className={fieldClass}
            />
          </Field>
          <Field label="Longest stay (nights)" htmlFor="max-nights">
            <Input
              id="max-nights"
              type="number"
              required
              min={1}
              value={draft.maxNights || ""}
              onChange={(event) => set("maxNights", Number(event.target.value))}
              className={fieldClass}
            />
          </Field>
        </div>
        <fieldset>
          <legend className="text-[15px] font-medium">
            Cancellation policy
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {HOST_CANCELLATION_POLICIES.map(({ value, label }) => (
              <PillRadio
                key={value}
                name="cancellationPolicy"
                value={value}
                checked={draft.cancellationPolicy === value}
                onChange={(policy) => set("cancellationPolicy", policy)}
              >
                {label}
              </PillRadio>
            ))}
          </div>
        </fieldset>
      </div>
    ),

    photos: (
      <div className="grid grid-cols-2 gap-3 min-[480px]:grid-cols-3">
        {photos.map((photo) => (
          <div
            key={photo.id}
            className="relative aspect-square overflow-hidden rounded-[10px] bg-muted"
          >
            {photo.image && (
              <Image
                src={photo.image}
                alt=""
                fill
                sizes="190px"
                className="object-cover"
              />
            )}
            <button
              type="button"
              aria-label="Remove photo"
              onClick={() => removePhoto(photo.id)}
              className="absolute top-1 right-1 flex size-11 items-center justify-center"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-card text-foreground">
                <X className="size-4" />
              </span>
            </button>
          </div>
        ))}
        <label
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[14px] border border-dashed border-foreground/40 bg-card/60 text-[15px] font-medium transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-disabled:cursor-progress has-disabled:opacity-60 hover:border-foreground",
            photos.length === 0 ? "col-span-full py-20" : "aspect-square"
          )}
        >
          <ImagePlus className="size-8" strokeWidth={1.25} />
          {busy ? "Uploading" : "Add photos"}
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={busy}
            className="sr-only"
            onChange={(event) => {
              addPhotos([...(event.target.files ?? [])])
              event.target.value = ""
            }}
          />
        </label>
      </div>
    ),
  }

  const nextLabel =
    step === "stay" ? "Save listing" : step === "photos" ? "Finish" : "Next"

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-20 border-b border-foreground/8 bg-peach">
        <div className="gutter flex h-[74px] items-center justify-between gap-4">
          <Link
            href="/host"
            className="flex items-center gap-2.5 text-[26px] leading-none font-light"
          >
            <LogoMark className="h-auto w-7" />
            Kiphaus
          </Link>
          <Button
            variant="outline"
            className="h-11 px-5 text-[14px]"
            render={<Link href={isHost ? "/host/dashboard" : "/host"} />}
            nativeButton={false}
          >
            Save and exit
          </Button>
        </div>
      </header>

      <main className="gutter grid flex-1 gap-x-[clamp(40px,6vw,110px)] overflow-x-clip min-[1001px]:grid-cols-2">
        <MotionConfig reducedMotion="user">
          <motion.form
            key={step}
            id="listing-question"
            onSubmit={handleNext}
            initial={{ opacity: 0, x: direction * 36 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "w-full max-w-[560px] self-center py-[clamp(36px,6vh,72px)]",
              !isOpening && "mx-auto text-center"
            )}
          >
            {isOpening && (
              <p className="mb-4 text-[18px] font-semibold">
                Step {part + 1} of {PARTS.length}
              </p>
            )}
            <h1
              ref={headingRef}
              tabIndex={-1}
              className={cn(
                "font-perfectly-nineties-regular tracking-[-0.02em] text-balance outline-none",
                isOpening
                  ? "text-[clamp(44px,5.4vw,84px)] leading-none"
                  : "text-[clamp(34px,3.9vw,58px)] leading-[1.04]"
              )}
            >
              {COPY[step].title}
            </h1>
            <p
              className={cn(
                "mt-4 text-balance text-muted-foreground",
                isOpening
                  ? "mt-6 max-w-[40ch] text-[19px] leading-relaxed"
                  : "mx-auto mb-10 max-w-[42ch] text-[17px] leading-relaxed"
              )}
            >
              {COPY[step].hint}
            </p>
            {questions[step]}
            {error && (
              <p role="alert" className="mt-6 text-[15px] text-destructive">
                {error}
              </p>
            )}
          </motion.form>
        </MotionConfig>

        <div
          className={cn(
            isOpening
              ? "max-[1000px]:order-first"
              : "hidden min-[1001px]:block"
          )}
        >
          {/* 74 header + 85 footer + 32 above and below */}
          <div className="mt-6 h-[38svh] min-[1001px]:sticky min-[1001px]:top-[106px] min-[1001px]:my-8 min-[1001px]:h-[calc(100svh-223px)] min-[1001px]:min-h-[420px]">
            {isOpening ? (
              <div
                aria-hidden="true"
                className="relative h-full overflow-hidden rounded-[32px] bg-peach min-[1001px]:rounded-[64px]"
              >
                <Image
                  src="/hero/villa.webp"
                  alt=""
                  fill
                  preload
                  sizes="(max-width: 1000px) 90vw, 40vw"
                  className="object-cover object-[42%_50%] [clip-path:inset(1px_round_31px)] min-[1001px]:[clip-path:inset(1px_round_63px)]"
                />
                <Fog
                  key={part}
                  cover={PART_FOG[part]}
                  className="inset-0"
                />
              </div>
            ) : (
              <ListingPreview
                draft={draft}
                photo={photos[0]?.image}
                icon={TYPE_ICON[draft.propertyType]}
                progress={index / (STEPS.length - 1)}
              />
            )}
          </div>
        </div>
      </main>

      <footer className="sticky bottom-0 z-20 bg-background pb-[env(safe-area-inset-bottom)]">
        <div
          role="progressbar"
          aria-label="Listing progress"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={index + 1}
          className="grid h-1 grid-cols-3 gap-1.5"
        >
          {PARTS.map((steps, number) => (
            <div key={steps[0]} className="overflow-hidden bg-foreground/12">
              <div
                className="h-full origin-left bg-foreground transition-transform duration-700 ease-reveal"
                style={{
                  transform: `scaleX(${
                    number === part
                      ? (steps as readonly Step[]).indexOf(step) /
                        (steps.length - 1)
                      : Number(number < part)
                  })`,
                }}
              />
            </div>
          ))}
        </div>
        <div className="gutter flex h-20 items-center justify-between">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={busy}
            className={cn(
              "-mx-3 h-11 rounded-full px-3 text-[16px] font-semibold underline underline-offset-4",
              index === 0 && "invisible"
            )}
          >
            Back
          </button>
          <Button
            type="submit"
            form="listing-question"
            disabled={busy}
            className="h-[50px] min-w-[124px] px-8 text-[16px] font-semibold"
          >
            {busy && step !== "photos" ? "Saving…" : nextLabel}
          </Button>
        </div>
      </footer>
    </div>
  )
}

function Field({
  label,
  htmlFor,
  className,
  children,
}: {
  label: string
  htmlFor: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn("flex flex-col justify-end gap-2.5", className)}>
      <Label htmlFor={htmlFor} className="text-[15px]">
        {label}
      </Label>
      {children}
    </div>
  )
}

function Tile({
  icon: Icon,
  children,
  ...input
}: { icon: LucideIcon } & ComponentProps<"input">) {
  return (
    <label className="relative flex min-h-[108px] cursor-pointer flex-col justify-between gap-4 rounded-[14px] border border-input bg-card p-4 text-left text-[15px] leading-tight font-medium transition-[border-color,box-shadow] duration-200 has-checked:border-foreground has-checked:shadow-[inset_0_0_0_1px_var(--foreground)] has-focus-visible:ring-3 has-focus-visible:ring-ring/50 hover:border-foreground">
      <input className="sr-only" {...input} />
      <Icon className="size-7" strokeWidth={1.25} aria-hidden="true" />
      {children}
    </label>
  )
}
