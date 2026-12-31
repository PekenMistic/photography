"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ArrowLeft, ArrowRight, Star } from "lucide-react"
import SmartImage from "@/components/SmartImage"
import { thumbnailUrl } from "@/lib/images"
import { cn } from "@/lib/utils"

export interface TestimonialItem {
  id: string
  quote: string
  name: string
  designation: string
  src?: string | null
  rating?: number
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

function Stars({ rating, className }: { rating?: number; className?: string }) {
  const value = Math.max(0, Math.min(5, Math.round(rating ?? 0)))
  if (value === 0) return null
  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      <span className="sr-only">Rating {value} dari 5</span>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={cn(
            "h-4 w-4",
            index < value ? "fill-accent text-accent" : "text-border",
          )}
        />
      ))}
    </div>
  )
}

/**
 * Testimoni beranimasi. Bila tidak ada foto klien, panel kiri menjadi kartu
 * monogram berisi inisial nama dan penilaian bintang, sehingga ulasan tanpa
 * foto tetap tampil rapi tanpa gambar placeholder karangan.
 */
export function AnimatedTestimonials({
  testimonials,
  autoplay = false,
  className,
}: {
  testimonials: TestimonialItem[]
  autoplay?: boolean
  className?: string
}) {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const reducedMotion = useReducedMotion()
  const liveRef = useRef<HTMLParagraphElement>(null)

  const count = testimonials.length
  const current = testimonials[active]

  const go = (direction: 1 | -1) => {
    setActive((previous) => (previous + direction + count) % count)
  }

  useEffect(() => {
    if (!autoplay || paused || count < 2) return
    const timer = window.setTimeout(() => {
      setActive((previous) => (previous + 1) % count)
    }, 7000)
    return () => window.clearTimeout(timer)
  }, [autoplay, paused, active, count])

  useEffect(() => {
    if (active > count - 1) setActive(0)
  }, [active, count])

  if (count === 0 || !current) return null

  const hasPhotos = testimonials.some((item) => Boolean(item.src))
  const rotation = (index: number) => (index % 2 === 0 ? -3 : 3)

  return (
    <div
      className={cn("w-full", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        className={cn(
          "grid items-center gap-8",
          hasPhotos && "md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-14",
        )}
      >
        <div
          className={cn(
            "relative mx-auto w-full max-w-[18rem]",
            hasPhotos ? "aspect-square" : "hidden md:block md:aspect-square md:max-w-[16rem]",
          )}
        >
          {hasPhotos ? (
            <AnimatePresence initial={false}>
              {testimonials.map((item, index) => {
                if (!item.src) return null
                const isActive = index === active
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{
                      opacity: isActive ? 1 : 0,
                      scale: isActive ? 1 : 0.92,
                      rotate: isActive ? 0 : rotation(index),
                      zIndex: isActive ? 20 : 10,
                    }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: reducedMotion ? 0 : 0.35, ease: "easeOut" }}
                    className="absolute inset-0 overflow-hidden rounded-3xl border border-border bg-muted"
                  >
                    <SmartImage
                      src={thumbnailUrl(item.src, 600)}
                      alt={`Foto ${item.name}`}
                      fill
                      width={600}
                      height={600}
                      sizes="(min-width: 768px) 20rem, 80vw"
                      className="object-cover"
                    />
                  </motion.div>
                )
              })}
            </AnimatePresence>
          ) : (
            <div className="flex h-full flex-col justify-between rounded-3xl border border-border bg-card p-6">
              <span aria-hidden="true" className="font-serif text-6xl leading-none text-accent">
                &ldquo;
              </span>
              <div>
                <p className="font-serif text-6xl leading-none tracking-tight text-foreground">
                  {initials(current.name) || "MP"}
                </p>
                <Stars rating={current.rating} className="mt-4" />
              </div>
            </div>
          )}
        </div>

        <div className="flex min-h-[15rem] flex-col justify-between">
          <AnimatePresence mode="wait" initial={false}>
            <motion.figure
              key={current.id}
              initial={{ opacity: 0, y: reducedMotion ? 0 : 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reducedMotion ? 0 : -10 }}
              transition={{ duration: reducedMotion ? 0 : 0.25, ease: "easeOut" }}
              className="flex flex-col"
            >
              <div className="md:hidden">
                <Stars rating={current.rating} />
              </div>
              <blockquote className="mt-4 text-xl leading-relaxed text-foreground sm:text-2xl md:mt-0">
                <p ref={liveRef}>&ldquo;{current.quote}&rdquo;</p>
              </blockquote>
              <figcaption className="mt-6">
                <p className="font-medium text-foreground">{current.name}</p>
                <p className="mt-0.5 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                  {current.designation}
                </p>
              </figcaption>
            </motion.figure>
          </AnimatePresence>

          {count > 1 && (
            <div className="mt-8 flex items-center gap-3">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Ulasan sebelumnya"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-accent/60 hover:bg-secondary"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Ulasan berikutnya"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-accent/60 hover:bg-secondary"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <p className="ml-2 text-xs font-medium tabular-nums text-muted-foreground" aria-live="polite">
                {active + 1} / {count}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
