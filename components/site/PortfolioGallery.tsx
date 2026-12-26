"use client"

import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"
import SmartImage from "@/components/SmartImage"
import PageHeader from "@/components/site/PageHeader"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { useDatabase } from "@/lib/database-context"
import { canonicalCategory, serviceCategories } from "@/lib/site"
import { cn } from "@/lib/utils"

const ALL = "Semua"

export default function PortfolioGallery() {
  const { portfolioItems, loading, error } = useDatabase()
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
    if (selectedIndex === null) return
    setSelectedIndex((selectedIndex + step + filteredItems.length) % filteredItems.length)
  }

  return (
    <div>
      <PageHeader
        eyebrow="Portofolio"
        title="Karya yang sudah kami buat"
        lead="Kumpulan bingkai dari pernikahan, potret, dan acara yang pernah kami dokumentasikan."
      />

      <section className="border-b border-border py-12 lg:py-16">
        <div className="container-page">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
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
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Cari judul atau keterangan"
                className="h-10 w-full rounded-sm border border-input bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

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
                      "rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "border-foreground bg-foreground text-background"
                        : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                    )}
                  >
                    {category}
                  </button>
                )
              })}
            </div>
          </div>

          {loading && (
            <div className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {[0, 1, 2].map((index) => (
                <div key={index} className="animate-pulse">
                  <div className="aspect-[4/5] bg-muted" />
                  <div className="mt-4 h-3 w-16 bg-muted" />
                  <div className="mt-3 h-6 w-2/3 bg-muted" />
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <p className="mt-12 text-sm text-destructive">
              Gagal memuat portofolio: {error}
            </p>
          )}

          {!loading && !error && filteredItems.length === 0 && (
            <div className="mt-12 max-w-md">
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

          {!loading && !error && filteredItems.length > 0 && (
            <>
              <p
                className="mt-8 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground"
                aria-live="polite"
              >
                {filteredItems.length} karya
              </p>
              <ul className="mt-6 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {filteredItems.map((item, index) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedIndex(index)}
                      className="group block w-full text-left"
                    >
                      <div className="relative aspect-[4/5] overflow-hidden border border-border bg-muted">
                        <SmartImage
                          src={item.imageUrl}
                          alt={item.title}
                          fill
                          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="mt-4">
                        <p className="eyebrow text-accent">{item.category}</p>
                        <h2 className="mt-2 font-serif text-2xl tracking-tight text-foreground">
                          {item.title}
                        </h2>
                        {item.description && (
                          <p className="truncate-2 mt-1.5 text-sm leading-relaxed text-muted-foreground">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      <Dialog open={selectedIndex !== null} onOpenChange={(open) => !open && setSelectedIndex(null)}>
        <DialogContent className="max-w-4xl gap-0 border-border bg-background p-0 sm:rounded-sm [&>button]:right-3 [&>button]:top-3 [&>button]:rounded-sm [&>button]:border [&>button]:border-band-foreground/25 [&>button]:bg-band/70 [&>button]:p-2 [&>button]:text-band-foreground [&>button]:opacity-100 [&>button]:hover:bg-band">
          {activeItem && (
            <>
              <DialogTitle className="sr-only">{activeItem.title}</DialogTitle>
              <div className="relative aspect-[4/3] w-full bg-band">
                <SmartImage
                  src={activeItem.imageUrl}
                  alt={activeItem.title}
                  fill
                  sizes="(min-width: 768px) 896px, 100vw"
                  className="object-contain"
                />
                {filteredItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => move(-1)}
                      aria-label="Karya sebelumnya"
                      className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-sm border border-band-foreground/25 bg-band/70 text-band-foreground transition-colors hover:bg-band"
                    >
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(1)}
                      aria-label="Karya berikutnya"
                      className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-sm border border-band-foreground/25 bg-band/70 text-band-foreground transition-colors hover:bg-band"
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
