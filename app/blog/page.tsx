import PageHeader from "@/components/site/PageHeader"
import BlogList from "@/components/site/BlogList"
import CtaBand from "@/components/site/CtaBand"
import JsonLd from "@/components/JsonLd"
import { generateMetadata } from "@/lib/seo-config"
import { blogListSchema, breadcrumbSchema, webPageSchema } from "@/lib/schema"
import { getPublishedPosts } from "@/lib/content"

export const dynamic = "force-dynamic"

const title = "Jurnal Fotografi Madiun | Madiun Photography"
const description =
  "Jurnal Madiun Photography: catatan proses, tips, dan cerita di balik sesi pemotretan pernikahan, pre-wedding, dan potret di Madiun."

export const metadata = generateMetadata({ title, description, path: "/blog" })

export default async function BlogPage() {
  const posts = await getPublishedPosts()

  return (
    <div>
      <JsonLd
        data={webPageSchema({ path: "/blog", name: title, description, type: "CollectionPage" })}
      />
      <JsonLd data={breadcrumbSchema([{ name: "Beranda", path: "/" }, { name: "Jurnal", path: "/blog" }])} />
      <JsonLd data={blogListSchema(posts)} />
      <PageHeader
        eyebrow="Jurnal"
        title="Jurnal fotografi dari Madiun"
        lead="Proses, tips, dan cerita di balik sesi pemotretan — ditulis oleh tim yang memotretnya."
      />
      <BlogList posts={posts} />
      <CtaBand />
    </div>
  )
}
