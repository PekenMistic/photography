import PageHeader from "@/components/site/PageHeader"
import BlogList from "@/components/site/BlogList"
import CtaBand from "@/components/site/CtaBand"
import { generateMetadata } from "@/lib/seo-config"

export const metadata = generateMetadata({
  title: "Jurnal",
  description:
    "Catatan dari studio Madiun Photography: proses, tips, dan cerita di balik sesi pemotretan.",
  url: "/blog",
})

export default function BlogPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Jurnal"
        title="Catatan dari studio"
        lead="Proses, tips, dan cerita di balik sesi pemotretan — ditulis oleh tim yang memotretnya."
      />
      <BlogList />
      <CtaBand />
    </div>
  )
}
