import Link from "next/link"
import { notFound } from "next/navigation"
import { and, desc, eq, ne } from "drizzle-orm"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import SmartImage from "@/components/SmartImage"
import CtaBand from "@/components/site/CtaBand"
import JsonLd from "@/components/JsonLd"
import { db } from "@/lib/database/config"
import { blogPosts } from "@/lib/database/schema"
import { formatDate } from "@/lib/site"
import { generateMetadata as buildMetadata } from "@/lib/seo-config"
import { blogPostingSchema, breadcrumbSchema } from "@/lib/schema"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: { slug: string } }) {
  try {
    const [post] = await db
      .select({
        title: blogPosts.title,
        excerpt: blogPosts.excerpt,
        image: blogPosts.image,
        author: blogPosts.author,
        date: blogPosts.date,
        createdAt: blogPosts.createdAt,
        updatedAt: blogPosts.updatedAt,
      })
      .from(blogPosts)
      .where(eq(blogPosts.id, params.slug))
      .limit(1)
    if (!post) return buildMetadata({ title: "Artikel tidak ditemukan | Madiun Photography", noIndex: true })
    return buildMetadata({
      title: `${post.title.trim()} | Madiun Photography`,
      description: post.excerpt || undefined,
      path: `/blog/${params.slug}`,
      image: post.image || undefined,
      type: "article",
      publishedTime: post.date || (post.createdAt ? post.createdAt.toISOString() : undefined),
      modifiedTime: post.updatedAt ? post.updatedAt.toISOString() : undefined,
      authors: post.author ? [post.author] : undefined,
    })
  } catch {
    return buildMetadata({ title: "Artikel tidak ditemukan | Madiun Photography", noIndex: true })
  }
}

async function getPost(id: string) {
  try {
    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.id, id)).limit(1)
    return post ?? null
  } catch {
    return null
  }
}

async function getRelatedPosts(currentId: string, category: string | null) {
  if (!category) return []
  try {
    return await db
      .select()
      .from(blogPosts)
      .where(
        and(
          eq(blogPosts.published, true),
          eq(blogPosts.category, category),
          ne(blogPosts.id, currentId),
        ),
      )
      .orderBy(desc(blogPosts.createdAt))
      .limit(3)
  } catch {
    return []
  }
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await getPost(params.slug)

  if (!post || !post.published) {
    notFound()
  }

  const relatedPosts = await getRelatedPosts(post.id, post.category)
  const paragraphs = post.content.split("\n").filter((paragraph) => paragraph.trim().length > 0)

  return (
    <div>
      <JsonLd
        data={blogPostingSchema({
          id: post.id,
          title: post.title,
          excerpt: post.excerpt,
          image: post.image,
          author: post.author,
          date: post.date,
          category: post.category,
          tags: post.tags,
          createdAt: post.createdAt,
          updatedAt: post.updatedAt,
        })}
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Beranda", path: "/" },
          { name: "Jurnal", path: "/blog" },
          { name: post.title, path: `/blog/${post.id}` },
        ])}
      />
      <article>
        <header className="border-b border-border">
          <div className="container-page py-12 lg:py-16">
            <div className="max-w-3xl">
              <Link
                href="/blog"
                className="group inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft
                  className="h-4 w-4 transition-transform group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
                Semua artikel
              </Link>

              {post.category && <p className="eyebrow mt-8 text-accent">{post.category}</p>}
              <h1 className="mt-4 font-serif text-4xl leading-[1.05] tracking-tight text-foreground sm:text-5xl">
                {post.title}
              </h1>
              {post.excerpt && (
                <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
                  {post.excerpt}
                </p>
              )}
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                <span>{post.author}</span>
                <span>{formatDate(post.date || post.createdAt)}</span>
                {post.readTime && <span>{post.readTime}</span>}
              </div>
            </div>
          </div>
        </header>

        {post.image && !post.image.includes("placeholder") && (
          <div className="container-page pt-10">
            <figure className="max-w-4xl">
              <div className="relative aspect-[16/9] overflow-hidden border border-border bg-muted">
                <SmartImage
                  src={post.image}
                  alt={post.title}
                  fill
                  width={1200}
                  height={675}
                  priority
                  sizes="(min-width: 1024px) 896px, 100vw"
                  className="object-cover"
                />
              </div>
            </figure>
          </div>
        )}

        <div className="container-page pb-16 pt-10 lg:pb-20">
          <div className="max-w-2xl space-y-5 text-base leading-relaxed text-foreground sm:text-lg">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          {post.tags && post.tags.length > 0 && (
            <ul className="mt-10 flex flex-wrap gap-2 border-t border-border pt-6">
              {post.tags.map((tag: string) => (
                <li
                  key={tag}
                  className="border border-border px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground"
                >
                  {tag}
                </li>
              ))}
            </ul>
          )}
        </div>
      </article>

      {relatedPosts.length > 0 && (
        <section className="border-t border-border py-14 lg:py-20">
          <div className="container-page">
            <h2 className="font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
              Artikel terkait
            </h2>
            <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((related) => (
                <li key={related.id}>
                  <Link href={`/blog/${related.id}`} className="group block">
                    <div className="relative aspect-[16/10] overflow-hidden border border-border bg-muted">
                      <SmartImage
                        src={related.image}
                        alt={related.title}
                        fill
                        width={1200}
                        height={750}
                        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </div>
                    <h3 className="mt-3 font-serif text-xl tracking-tight text-foreground transition-colors group-hover:text-accent">
                      {related.title}
                    </h3>
                    <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                      {formatDate(related.date || related.createdAt)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {relatedPosts.length === 0 && (
        <div className="container-page border-t border-border py-10">
          <Link
            href="/blog"
            className="group inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            Kembali ke jurnal
            <ArrowUpRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      )}

      <CtaBand />
    </div>
  )
}
