import type { MetadataRoute } from "next"
import { getPublishedPosts } from "@/lib/content"
import { pageUrl } from "@/lib/seo-config"

export const dynamic = "force-dynamic"

// Tanggal perubahan konten signifikan terakhir untuk halaman statis.
const STATIC_LAST_MODIFIED = new Date("2026-12-26")

const STATIC_PATHS = [
  "/",
  "/services",
  "/portfolio",
  "/pricing",
  "/about",
  "/blog",
  "/book",
  "/reviews",
  "/contact",
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedPosts()

  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: pageUrl(path),
    lastModified: STATIC_LAST_MODIFIED,
  }))

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: pageUrl(`/blog/${post.id}`),
    lastModified: post.updatedAt ?? (post.date ? new Date(post.date) : STATIC_LAST_MODIFIED),
  }))

  return [...staticEntries, ...postEntries]
}
