import PageHeader from "@/components/site/PageHeader"
import PortfolioShowcase from "@/components/site/PortfolioShowcase"
import type { PortfolioItemData } from "@/lib/content"

export default function PortfolioGallery({ items }: { items: PortfolioItemData[] }) {
  return (
    <div>
      <PageHeader
        eyebrow="Portofolio"
        title="Portofolio fotografi di Madiun"
        lead="Kumpulan bingkai dari pernikahan, potret, dan acara yang pernah kami dokumentasikan."
      />

      <section className="border-b border-border py-12 lg:py-16">
        <div className="container-page">
          <PortfolioShowcase items={items} showFilters showSearch />
        </div>
      </section>
    </div>
  )
}
