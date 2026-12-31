"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowLeft, ArrowRight, X } from "lucide-react"
import SmartImage from "@/components/SmartImage"
import { thumbnailUrl } from "@/lib/images"
import { cn } from "@/lib/utils"

export interface AppleCardData {
  id: string
  src: string
  title: string
  category?: string | null
  content: ReactNode
  /** Label aksesibel untuk tombol pembuka kartu. */
  openLabel?: string
}

const CARD_WIDTH = 340
const CARD_GAP = 20

function AppleCard({ card }: { card: AppleCardData }) {
  const [open, setOpen] = useState(false)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 40)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close()
    }
    document.addEventListener("keydown", onKeyDown)

    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener("keydown", onKeyDown)
      document.body.style.overflow = previousOverflow
      triggerRef.current?.focus?.()
    }
  }, [open, close])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={card.openLabel ?? `Baca ${card.title}`}
        aria-haspopup="dialog"
        className="group relative flex h-[26rem] w-[17rem] flex-col justify-start overflow-hidden rounded-3xl border border-border bg-muted text-left transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:h-[30rem] sm:w-[21rem]"
      >
        <SmartImage
          src={thumbnailUrl(card.src, 900)}
          alt={card.title}
          fill
          width={900}
          height={1200}
          sizes="(min-width: 640px) 21rem, 17rem"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-band/75 via-band/20 to-transparent" />
        <div className="relative z-10 p-6 text-band-foreground">
          {card.category && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-band-foreground/80">
              {card.category}
            </p>
          )}
          <h3 className="mt-2 max-w-[15rem] font-serif text-2xl leading-tight tracking-tight sm:text-3xl">
            {card.title}
          </h3>
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[80] overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
              className="fixed inset-0 bg-band/85 backdrop-blur-sm"
            />
            <div className="relative flex min-h-full items-start justify-center p-3 sm:p-6">
              <motion.article
                role="dialog"
                aria-modal="true"
                aria-label={card.title}
                initial={{ opacity: 0, y: 24, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.98 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="relative z-10 my-4 w-full max-w-3xl overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-2xl shadow-band/50 sm:my-10"
              >
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={close}
                  aria-label="Tutup artikel"
                  className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/85 text-foreground backdrop-blur transition-colors hover:bg-secondary"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>

                <div className="relative aspect-[16/9] w-full bg-muted">
                  <SmartImage
                    src={card.src}
                    alt={card.title}
                    fill
                    width={1200}
                    height={675}
                    sizes="(min-width: 768px) 768px, 100vw"
                    className="object-cover"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-band via-band/50 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-band-foreground sm:p-8">
                    {card.category && (
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-band-foreground/80">
                        {card.category}
                      </p>
                    )}
                    <h2 className="mt-2 font-serif text-2xl leading-tight tracking-tight sm:text-4xl">
                      {card.title}
                    </h2>
                  </div>
                </div>

                <div className="p-5 sm:p-8">{card.content}</div>
              </motion.article>
            </div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}

export function AppleCardsCarousel({
  cards,
  className,
}: {
  cards: AppleCardData[]
  className?: string
}) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const updateScrollState = useCallback(() => {
    const node = scrollerRef.current
    if (!node) return
    setCanScrollLeft(node.scrollLeft > 8)
    setCanScrollRight(node.scrollLeft + node.clientWidth < node.scrollWidth - 8)
  }, [])

  useEffect(() => {
    updateScrollState()
    window.addEventListener("resize", updateScrollState)
    return () => window.removeEventListener("resize", updateScrollState)
  }, [updateScrollState, cards.length])

  const scrollByCard = (direction: 1 | -1) => {
    scrollerRef.current?.scrollBy({
      left: direction * (CARD_WIDTH + CARD_GAP),
      behavior: "smooth",
    })
  }

  if (cards.length === 0) return null

  const hasOverflow = canScrollLeft || canScrollRight

  return (
    <div className={cn("relative", className)}>
      <div
        ref={scrollerRef}
        onScroll={updateScrollState}
        className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:-mx-8 sm:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {cards.map((card) => (
          <div key={card.id} className="snap-start">
            <AppleCard card={card} />
          </div>
        ))}
      </div>

      {hasOverflow && (
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            disabled={!canScrollLeft}
            aria-label="Geser artikel ke kiri"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-accent/60 hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            disabled={!canScrollRight}
            aria-label="Geser artikel ke kanan"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-accent/60 hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  )
}
