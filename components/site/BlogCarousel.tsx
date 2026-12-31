"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { AppleCardsCarousel, type AppleCardData } from "@/components/ui/apple-cards-carousel"
import { imageOrFallback } from "@/lib/images"
import { formatDate } from "@/lib/site"
import type { BlogPostData } from "@/lib/content"

export default function BlogCarousel({ posts }: { posts: BlogPostData[] }) {
  const cards: AppleCardData[] = posts.map((post) => ({
    id: post.id,
    src: imageOrFallback(post.image),
    title: post.title,
    category: post.category,
    openLabel: `Baca ringkasan artikel: ${post.title}`,
    content: (
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          <span>{post.author}</span>
          <span>{formatDate(post.date || post.createdAt)}</span>
          {post.readTime && <span>{post.readTime}</span>}
        </div>
        {post.excerpt && (
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">{post.excerpt}</p>
        )}
        <div>
          <Link href={`/blog/${post.id}`} className="btn-accent">
            Baca artikel lengkap
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    ),
  }))

  return <AppleCardsCarousel cards={cards} />
}
