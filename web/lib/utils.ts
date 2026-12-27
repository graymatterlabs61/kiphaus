import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// Without this, `text-body` reads as a color and silently drops the real one:
// `text-primary-foreground text-body` rendered buttons with invisible labels.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "micro",
        "caption",
        "body-sm",
        "body",
        "heading-sm",
        "heading",
        "display",
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
