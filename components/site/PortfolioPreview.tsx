import Link from "next/link"
import { ArrowRight } from "lucide-react"
import PortfolioShowcase from "@/components/site/PortfolioShowcase"
import type { PortfolioItemData } from "@/lib/content"

export default function PortfolioPreview({ items: allItems }: { items: PortfolioItemData[] }) {
  const items = [...allItems]
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 3)

  return (
    <section className="border-b border-border py-20 lg:py-28">
      <div className="container-page">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-accent">Portofolio</p>
            <h2 className="mt-4 font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
              Karya pilihan
            </h2>
          </div>
          <Link
            href="/portfolio"
            className="group inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            Semua karya
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="mt-10">
          <PortfolioShowcase items={items} />
        </div>

        {items.length > 0 && (
          <p className="mt-6 text-sm text-muted-foreground">
            Klik salah satu karya untuk melihatnya lebih besar.
          </p>
        )}
      </div>
    </section>
  )
}
