"use client"

import { useMemo, useState, type KeyboardEvent } from "react"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"
import SmartImage from "@/components/SmartImage"
import { FocusCards, type FocusCardData } from "@/components/ui/focus-cards"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { canonicalCategory, serviceCategories } from "@/lib/site"
import type { PortfolioItemData } from "@/lib/content"
import { cn } from "@/lib/utils"

const ALL = "Semua"

export default function PortfolioShowcase({
  items: portfolioItems,
  showFilters = false,
  showSearch = false,
  columnsClass,
}: {
  items: PortfolioItemData[]
  showFilters?: boolean
  showSearch?: boolean
  columnsClass?: string
}) {
  const [selectedCategory, setSelectedCategory] = useState(ALL)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)

  const categories = useMemo(() => {
    const standard = serviceCategories.map((service) => service.name)
    const known = new Set(standard.map((name) => canonicalCategory(name)))
    const extra = portfolioItems
      .map((item) => item.category)
      .filter((category) => category && !known.has(canonicalCategory(category)))
    return [ALL, ...standard, ...Array.from(new Set(extra))]
  }, [portfolioItems])

  const filteredItems = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return portfolioItems.filter((item) => {
      const matchesCategory =
        selectedCategory === ALL ||
        canonicalCategory(item.category) === canonicalCategory(selectedCategory)
      const matchesSearch =
        !term ||
        item.title.toLowerCase().includes(term) ||
        (item.description || "").toLowerCase().includes(term)
      return matchesCategory && matchesSearch
    })
  }, [portfolioItems, selectedCategory, searchTerm])

  const activeItem = selectedIndex !== null ? filteredItems[selectedIndex] : null

  const move = (step: number) => {
    if (selectedIndex === null || filteredItems.length === 0) return
    setSelectedIndex((selectedIndex + step + filteredItems.length) % filteredItems.length)
  }

  const onDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      move(-1)
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      move(1)
    }
  }

  const cards: FocusCardData[] = filteredItems.map((item, index) => ({
    id: item.id,
    title: item.title,
    src: item.imageUrl,
    category: item.category,
    description: item.description,
    onSelect: () => setSelectedIndex(index),
  }))

  return (
    <div>
      {(showFilters || showSearch) && (
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          {showSearch && (
            <div className="relative w-full md:max-w-xs">
              <label htmlFor="portfolio-search" className="sr-only">
                Cari karya
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                id="portfolio-search"
                type="search"
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value)
                  setSelectedIndex(null)
                }}
                placeholder="Cari judul atau keterangan"
                className="h-11 w-full rounded-full border border-input bg-card pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          )}

          {showFilters && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
              {categories.map((category) => {
                const active = selectedCategory === category
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedCategory(category)
                      setSelectedIndex(null)
                    }}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-border text-muted-foreground hover:border-accent/50 hover:text-foreground",
                    )}
                  >
                    {category}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}

      {filteredItems.length === 0 && (
        <div className="mt-10 max-w-md">
          <p className="font-serif text-2xl text-foreground">
            {portfolioItems.length === 0 ? "Belum ada karya" : "Tidak ada hasil"}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {portfolioItems.length === 0
              ? "Karya akan muncul di sini setelah ditambahkan melalui panel admin."
              : "Coba ubah filter kategori atau kata kunci pencarian."}
          </p>
        </div>
      )}

      {filteredItems.length > 0 && (
        <>
          {(showFilters || showSearch) && (
            <p
              className="mt-6 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground"
              aria-live="polite"
            >
              {filteredItems.length} karya
            </p>
          )}
          <FocusCards cards={cards} className={cn(showFilters || showSearch ? "mt-5" : "mt-0", columnsClass)} />
        </>
      )}

      <Dialog open={selectedIndex !== null} onOpenChange={(open) => !open && setSelectedIndex(null)}>
        <DialogContent
          onKeyDown={onDialogKeyDown}
          className="max-w-4xl gap-0 overflow-hidden rounded-2xl border-border bg-background p-0 [&>button]:right-3 [&>button]:top-3 [&>button]:z-20 [&>button]:rounded-full [&>button]:border [&>button]:border-band-foreground/25 [&>button]:bg-band/70 [&>button]:p-2 [&>button]:text-band-foreground [&>button]:opacity-100 [&>button]:hover:bg-band"
        >
          {activeItem && (
            <>
              <DialogTitle className="sr-only">{activeItem.title}</DialogTitle>
              <div className="relative aspect-[4/3] w-full bg-band">
                <SmartImage
                  src={activeItem.imageUrl}
                  alt={activeItem.title}
                  fill
                  width={1200}
                  height={900}
                  sizes="(min-width: 768px) 896px, 100vw"
                  className="object-contain"
                />
                {filteredItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => move(-1)}
                      aria-label="Karya sebelumnya"
                      className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-band-foreground/25 bg-band/70 text-band-foreground transition-colors hover:bg-band"
                    >
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(1)}
                      aria-label="Karya berikutnya"
                      className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-band-foreground/25 bg-band/70 text-band-foreground transition-colors hover:bg-band"
                    >
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
              <div className="flex flex-col gap-2 border-t border-border p-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="eyebrow text-accent">{activeItem.category}</p>
                  <h2 className="mt-1.5 font-serif text-2xl tracking-tight text-foreground">
                    {activeItem.title}
                  </h2>
                  {activeItem.description && (
                    <p className="mt-1 text-sm text-muted-foreground">{activeItem.description}</p>
                  )}
                </div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                  {(selectedIndex ?? 0) + 1} / {filteredItems.length}
                </p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
