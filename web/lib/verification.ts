import type { VerificationLevel } from "@/types"

/** The four checks, in the order they are done. */
export const VERIFICATION_LEVELS: { level: VerificationLevel; text: string }[] =
  [
    { level: 1, text: "We check the host's government ID." },
    {
      level: 2,
      text: "Ownership or management papers are matched to the address.",
    },
    {
      level: 3,
      text: "On a live video call, the host walks us through every room, so the photos have to be real.",
    },
    {
      level: 4,
      text: "Someone from Kiphaus visits in person. No home can rank higher.",
    },
  ]

/** Fog left over a home once 0, 1, 2, 3 or 4 levels are done. */
export const FOG_AT_LEVEL = [1, 0.7, 0.46, 0.22, 0]
