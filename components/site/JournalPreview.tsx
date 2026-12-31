import Link from "next/link"
import { ArrowRight } from "lucide-react"
import BlogCarousel from "@/components/site/BlogCarousel"
import type { BlogPostData } from "@/lib/content"

export default function JournalPreview({ posts: allPosts }: { posts: BlogPostData[] }) {
  const posts = allPosts.slice(0, 4)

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
          {posts.length > 0 && (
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
          )}
        </div>

        {posts.length === 0 ? (
          <p className="mt-10 max-w-md text-sm leading-relaxed text-muted-foreground">
            Belum ada artikel yang diterbitkan. Tulisan dari studio akan muncul di sini setelah
            diterbitkan melalui panel admin.
          </p>
        ) : (
          <div className="mt-10">
            <BlogCarousel posts={posts} />
          </div>
        )}
      </div>
    </section>
  )
}
