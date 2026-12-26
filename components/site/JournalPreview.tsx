"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import SmartImage from "@/components/SmartImage"
import { useDatabase } from "@/lib/database-context"
import { formatDate } from "@/lib/site"

export default function JournalPreview() {
  const { blogPosts, loading } = useDatabase()

  const posts = blogPosts
    .filter((post) => post.published)
    .sort(
      (a, b) =>
        new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime(),
    )
    .slice(0, 2)

  if (!loading && posts.length === 0) return null

  return (
    <section className="border-b border-border py-20 lg:py-28">
      <div className="container-page">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-accent">Jurnal</p>
            <h2 className="mt-4 font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
              Catatan dari studio
            </h2>
          </div>
          <Link
            href="/blog"
            className="group inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            Semua artikel
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        {loading ? (
          <div className="mt-12 grid gap-8 sm:grid-cols-2" aria-hidden="true">
            {[0, 1].map((index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-[16/10] bg-muted" />
                <div className="mt-4 h-3 w-24 bg-muted" />
                <div className="mt-3 h-7 w-3/4 bg-muted" />
              </div>
            ))}
          </div>
        ) : (
          <ul className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2">
            {posts.map((post) => (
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
                  <h3 className="mt-2 font-serif text-2xl tracking-tight text-foreground transition-colors group-hover:text-accent sm:text-3xl">
                    {post.title}
                  </h3>
                  {post.excerpt && (
                    <p className="truncate-2 mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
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
