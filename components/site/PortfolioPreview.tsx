"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import SmartImage from "@/components/SmartImage"
import { useDatabase } from "@/lib/database-context"

export default function PortfolioPreview() {
  const { portfolioItems, loading } = useDatabase()

  const items = [...portfolioItems]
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

        {loading ? (
          <div className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
            {[0, 1, 2].map((index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-[4/5] bg-muted" />
                <div className="mt-4 h-3 w-16 bg-muted" />
                <div className="mt-3 h-6 w-2/3 bg-muted" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="mt-12 max-w-md text-sm leading-relaxed text-muted-foreground">
            Belum ada karya yang ditampilkan di sini. Portofolio akan muncul otomatis
            setelah ditambahkan melalui panel admin.
          </p>
        ) : (
          <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <li key={item.id}>
                <Link href="/portfolio" className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden border border-border bg-muted">
                    <SmartImage
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="eyebrow text-accent">{item.category}</p>
                      <h3 className="mt-2 font-serif text-2xl tracking-tight text-foreground">
                        {item.title}
                      </h3>
                    </div>
                    <ArrowRight
                      className="mt-1 h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
