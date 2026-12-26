import PortfolioGallery from "@/components/site/PortfolioGallery"
import { generateMetadata } from "@/lib/seo-config"

export const metadata = generateMetadata({
  title: "Portofolio",
  description:
    "Portofolio Madiun Photography: pernikahan, pre-wedding, potret, keluarga, acara, dan korporat di Madiun dan sekitarnya.",
  url: "/portfolio",
})

export default function PortfolioPage() {
  return <PortfolioGallery />
}
