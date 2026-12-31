"use client"

import { memo, useState, type KeyboardEvent } from "react"
import Link from "next/link"
import SmartImage from "@/components/SmartImage"
import { thumbnailUrl } from "@/lib/images"
import { cn } from "@/lib/utils"

export interface FocusCardData {
  id: string
  title: string
  src: string
  category?: string | null
  description?: string | null
  /** Bila diisi, kartu menjadi tautan. */
  href?: string
  /** Bila diisi, kartu menjadi tombol (mis. membuka lightbox). */
  onSelect?: () => void
}

const cardShell =
  "group relative block aspect-[4/5] w-full overflow-hidden rounded-2xl border border-border bg-muted text-left transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

const FocusCard = memo(function FocusCard({
  card,
  index,
  hovered,
  onHover,
}: {
  card: FocusCardData
  index: number
  hovered: number | null
  onHover: (index: number | null) => void
}) {
  const isDimmed = hovered !== null && hovered !== index

  const content = (
    <>
      <SmartImage
        src={thumbnailUrl(card.src, 900)}
        alt={card.title}
        fill
        width={1200}
        height={1500}
        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-background via-background/60 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
        <div className="min-w-0">
          {card.category && <p className="eyebrow text-accent">{card.category}</p>}
          <h3 className="mt-1.5 font-serif text-xl leading-tight tracking-tight text-foreground sm:text-2xl">
            {card.title}
          </h3>
        </div>
        <span
          aria-hidden="true"
          className="mb-1 inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-border bg-background/70 text-foreground opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100 -translate-x-1"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
            <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </>
  )

  const sharedProps = {
    onMouseEnter: () => onHover(index),
    onMouseLeave: () => onHover(null),
    onFocus: () => onHover(index),
    onBlur: () => onHover(null),
    "aria-label": card.category ? `${card.title} — ${card.category}` : card.title,
    className: cn(cardShell, isDimmed && "md:scale-[0.98] md:opacity-55"),
  }

  if (card.href) {
    return (
      <Link href={card.href} {...sharedProps}>
        {content}
      </Link>
    )
  }

  return (
    <button
      type="button"
      onClick={() => card.onSelect?.()}
      onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          card.onSelect?.()
        }
      }}
      {...sharedProps}
    >
      {content}
    </button>
  )
})

export function FocusCards({
  cards,
  className,
}: {
  cards: FocusCardData[]
  className?: string
}) {
  const [hovered, setHovered] = useState<number | null>(null)

  return (
    <ul className={cn("grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {cards.map((card, index) => (
        <li key={card.id}>
          <FocusCard card={card} index={index} hovered={hovered} onHover={setHovered} />
        </li>
      ))}
    </ul>
  )
}
