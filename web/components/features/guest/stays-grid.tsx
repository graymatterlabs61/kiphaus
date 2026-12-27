"use client"

import { MotionConfig, motion } from "motion/react"
import { EASE_OUT } from "@/components/motion/transitions"
import type { Property } from "@/types"
import { PropertyCard } from "./property-card"

/** Two-up on small screens, four-up on desktop; each column enters 90ms later. */
export function StaysGrid({ properties }: { properties: Property[] }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="grid grid-cols-2 gap-[clamp(14px,2.2vw,30px)] min-[1001px]:grid-cols-4">
        {properties.map((property, index) => (
          <motion.div
            key={property.id}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -40px" }}
            transition={{
              duration: 0.9,
              delay: (index % 4) * 0.09,
              ease: EASE_OUT,
            }}
          >
            <PropertyCard property={property} />
          </motion.div>
        ))}
      </div>
    </MotionConfig>
  )
}
