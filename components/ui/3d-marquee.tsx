"use client"

import { MotionConfig, motion } from "framer-motion"
import { cn } from "@/lib/utils"

export interface MarqueeImage {
  src: string
  alt: string
}

const COLUMN_COUNT = 4

/**
 * Marquee 3D bergaya dinding foto: empat kolom foto yang bergerak naik-turun
 * perlahan di atas bidang miring. Dipakai sebagai latar hero, jadi seluruh
 * gambar bersifat dekoratif bagi pembaca layar (alt kosong) agar tidak
 * membacakan isi portofolio dua kali.
 */
export function ThreeDMarquee({
  images,
  className,
}: {
  images: MarqueeImage[]
  className?: string
}) {
  if (images.length === 0) return null

  // Setiap kolom butuh minimal dua foto agar gerakannya kontinu.
  const pool = images.length >= COLUMN_COUNT * 2 ? images : [...images, ...images]
  const chunkSize = Math.ceil(pool.length / COLUMN_COUNT)
  const columns = Array.from({ length: COLUMN_COUNT }, (_, columnIndex) =>
    pool.slice(columnIndex * chunkSize, columnIndex * chunkSize + chunkSize),
  )

  return (
    <MotionConfig reducedMotion="user">
      <div
        aria-hidden="true"
        className={cn(
          "relative h-[540px] overflow-hidden rounded-3xl border border-border bg-muted lg:h-[600px]",
          className,
        )}
      >
        <div className="flex size-full items-center justify-center [perspective:1400px]">
          <div
            style={{ transform: "translate(-42%, -46%) rotateX(55deg) rotateZ(-45deg)" }}
            className="absolute left-1/2 top-1/2 grid h-[1650px] w-[1650px] origin-center grid-cols-4 gap-5 [transform-style:preserve-3d]"
          >
            {columns.map((column, columnIndex) => (
              <motion.div
                key={`marquee-column-${columnIndex}`}
                animate={{ y: columnIndex % 2 === 0 ? [0, 150] : [0, -150] }}
                transition={{
                  duration: columnIndex % 2 === 0 ? 18 : 22,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "easeInOut",
                }}
                className="flex flex-col gap-5"
              >
                {column.map((image, imageIndex) => (
                  <motion.img
                    key={`${image.src}-${imageIndex}`}
                    src={image.src}
                    alt=""
                    width={970}
                    height={700}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    whileHover={{ scale: 1.03 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="aspect-[970/700] w-full rounded-xl border border-border/60 object-cover"
                  />
                ))}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Pudarkan tepi agar dinding foto menyatu dengan latar hero */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-background to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </div>
    </MotionConfig>
  )
}
