import PortfolioGallery from "@/components/site/PortfolioGallery"
import JsonLd from "@/components/JsonLd"
import { generateMetadata } from "@/lib/seo-config"
import { breadcrumbSchema, webPageSchema } from "@/lib/schema"
import { getPortfolioItems } from "@/lib/content"

export const dynamic = "force-dynamic"

const title = "Portofolio Fotografi Madiun | Madiun Photography"
const description =
  "Lihat portofolio Madiun Photography: dokumentasi pernikahan, pre-wedding, potret, keluarga, dan acara di Madiun dan sekitarnya."

export const metadata = generateMetadata({ title, description, path: "/portfolio" })

export default async function PortfolioPage() {
  const items = await getPortfolioItems()

  return (
    <>
      <JsonLd
        data={webPageSchema({
          path: "/portfolio",
          name: title,
          description,
          type: "CollectionPage",
        })}
      />
      <JsonLd
        data={breadcrumbSchema([{ name: "Beranda", path: "/" }, { name: "Portofolio", path: "/portfolio" }])}
      />
      <PortfolioGallery items={items} />
    </>
  )
}
