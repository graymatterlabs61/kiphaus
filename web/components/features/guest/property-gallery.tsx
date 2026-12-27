"use client"

import { useState } from "react"
import Image from "next/image"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import type { Property } from "@/types"
import { FlightPhoto } from "./flight-photo"
import { CARD_PHOTO_SIZES, HeartButton } from "./property-card"

const THUMBS = 3

export function PropertyGallery({ property }: { property: Property }) {
  const { images, title } = property
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const open = (index: number) => {
    setActiveIndex(index)
    setLightboxOpen(true)
  }

  if (images.length === 0) {
    return (
      <div className="flex aspect-[512/445] w-full items-center justify-center rounded-[10px] bg-muted text-sm text-muted-foreground">
        No photos yet
      </div>
    )
  }

  const thumbs = images.slice(1, 1 + THUMBS)
  const hidden = images.length - 1 - THUMBS

  return (
    <div>
      <div className="relative">
        <FlightPhoto className="relative aspect-[512/445] overflow-hidden rounded-[10px] bg-muted">
          <button
            type="button"
            className="absolute inset-0"
            aria-label={`View photos of ${title}`}
            onClick={() => open(0)}
          >
            {/* The card's file is already cached, so it paints at once under the sharp one. */}
            <Image
              src={images[0]}
              alt=""
              fill
              sizes={CARD_PHOTO_SIZES}
              loading="eager"
              className="object-cover"
            />
            <Image
              src={images[0]}
              alt={title}
              fill
              preload
              sizes="(max-width: 1000px) 100vw, 45vw"
              className="object-cover"
            />
          </button>
        </FlightPhoto>
        <HeartButton
          property={property}
          className="absolute top-4 right-4 size-10 [&_svg]:size-5"
        />
      </div>

      {thumbs.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-4">
          {thumbs.map((image, i) => (
            <button
              key={image}
              type="button"
              aria-label={`View photo ${i + 2} of ${images.length}`}
              onClick={() => open(i + 1)}
              className="relative aspect-square rise-in overflow-hidden rounded-[10px] bg-muted transition-[translate,box-shadow] duration-500 ease-reveal [--i:0] hover:-translate-y-1.5 hover:shadow-[0_16px_34px_rgba(110,60,50,.24)]"
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="(max-width: 1000px) 33vw, 15vw"
                className="object-cover"
              />
              {i === THUMBS - 1 && hidden > 0 && (
                <span className="absolute inset-0 flex items-center justify-center bg-[rgba(29,18,20,.55)] text-[26px] font-medium text-white">
                  +{hidden}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="border-none bg-black/95 p-0 text-white shadow-none sm:max-w-5xl">
          <DialogTitle className="sr-only">Photos of {title}</DialogTitle>
          <div className="relative flex h-[85vh] w-full items-center justify-center">
            <Image
              src={images[activeIndex]}
              alt={title}
              fill
              className="object-contain"
              sizes="100vw"
              priority
            />
          </div>
          {images.length > 1 && (
            <div className="absolute right-0 bottom-4 left-0 flex justify-center">
              <div className="no-scrollbar flex max-w-full gap-2 overflow-x-auto rounded-xl bg-black/50 p-2 backdrop-blur-sm">
                {images.map((image, index) => (
                  <button
                    key={image}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className={cn(
                      "relative size-16 shrink-0 overflow-hidden rounded-md transition focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none",
                      index === activeIndex
                        ? "ring-2 ring-white"
                        : "opacity-50 hover:opacity-100"
                    )}
                  >
                    <Image
                      src={image}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
