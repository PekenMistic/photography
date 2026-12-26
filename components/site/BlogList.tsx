"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Search } from "lucide-react"
import SmartImage from "@/components/SmartImage"
import { useDatabase } from "@/lib/database-context"
import { formatDate } from "@/lib/site"
import { cn } from "@/lib/utils"

const ALL = "Semua"

export default function BlogList() {
  const { blogPosts, loading, error } = useDatabase()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState(ALL)

  const publishedPosts = useMemo(
    () =>
      blogPosts
        .filter((post) => post.published)
        .sort(
          (a, b) =>
            new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime(),
        ),
    [blogPosts],
  )

  const categories = useMemo(
    () => [ALL, ...Array.from(new Set(publishedPosts.map((post) => post.category).filter(Boolean)))],
    [publishedPosts],
  )

  const filteredPosts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return publishedPosts.filter((post) => {
      const matchesCategory = selectedCategory === ALL || post.category === selectedCategory
      const matchesSearch =
        !term ||
        post.title.toLowerCase().includes(term) ||
        (post.excerpt || "").toLowerCase().includes(term)
      return matchesCategory && matchesSearch
    })
  }, [publishedPosts, selectedCategory, searchTerm])

  return (
    <section className="border-b border-border py-12 lg:py-16">
      <div className="container-page">
        {publishedPosts.length > 0 && (
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-xs">
              <label htmlFor="blog-search" className="sr-only">
                Cari artikel
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                id="blog-search"
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Cari artikel"
                className="h-10 w-full rounded-sm border border-input bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            {categories.length > 1 && (
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
                {categories.map((category) => {
                  const active = selectedCategory === category
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedCategory(category)}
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
            )}
          </div>
        )}

        {loading && (
          <div className="mt-12 grid gap-8 sm:grid-cols-2" aria-hidden="true">
            {[0, 1].map((index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-[16/10] bg-muted" />
                <div className="mt-4 h-3 w-24 bg-muted" />
                <div className="mt-3 h-7 w-3/4 bg-muted" />
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <p className="mt-12 text-sm text-destructive">Gagal memuat artikel: {error}</p>
        )}

        {!loading && !error && publishedPosts.length === 0 && (
          <div className="mt-10 max-w-md">
            <p className="font-serif text-2xl text-foreground">Belum ada artikel</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Tulisan dari studio akan muncul di sini setelah diterbitkan melalui panel admin.
            </p>
          </div>
        )}

        {!loading && !error && publishedPosts.length > 0 && filteredPosts.length === 0 && (
          <div className="mt-10 max-w-md">
            <p className="font-serif text-2xl text-foreground">Tidak ada hasil</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Coba ubah kata kunci atau filter kategori.
            </p>
          </div>
        )}

        {!loading && !error && filteredPosts.length > 0 && (
          <ul className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2">
            {filteredPosts.map((post) => (
              <li key={post.id}>
                <Link href={`/blog/${post.id}`} className="group block">
                  <div className="relative aspect-[16/10] overflow-hidden border border-border bg-muted">
                    <SmartImage
                      src={post.image}
                      alt={post.title}
                      fill
                      sizes="(min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                    <span>{formatDate(post.date || post.createdAt)}</span>
                    {post.category && <span className="text-accent">{post.category}</span>}
                  </div>
                  <h2 className="mt-2 font-serif text-2xl tracking-tight text-foreground transition-colors group-hover:text-accent sm:text-3xl">
                    {post.title}
                  </h2>
                  {post.excerpt && (
                    <p className="truncate-3 mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {post.excerpt}
                    </p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
