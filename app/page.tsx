import Hero from "@/components/site/Hero"
import PortfolioPreview from "@/components/site/PortfolioPreview"
import ServicesList from "@/components/site/ServicesList"
import Approach from "@/components/site/Approach"
import ReviewsSection from "@/components/site/ReviewsSection"
import JournalPreview from "@/components/site/JournalPreview"
import FaqSection from "@/components/site/FaqSection"
import CtaBand from "@/components/site/CtaBand"
import JsonLd from "@/components/JsonLd"
import { generateMetadata, siteConfig } from "@/lib/seo-config"
import { webPageSchema } from "@/lib/schema"
import {
  getActiveFaqs,
  getActiveServices,
  getApprovedReviews,
  getPortfolioItems,
  getPublishedPosts,
} from "@/lib/content"
import { thumbnailUrl } from "@/lib/images"
import type { MarqueeImage } from "@/components/ui/3d-marquee"

export const dynamic = "force-dynamic"

export const metadata = generateMetadata({
  path: "/",
  title: siteConfig.defaultTitle,
  description: siteConfig.description,
})

// Foto studio yang sudah ada di repositori; dipakai untuk merapikan kolase hero
// bila portofolio di database belum banyak.
const STUDIO_IMAGES: MarqueeImage[] = [
  { src: "/images/photo.jpg", alt: "Kamera film Zenit 11 dengan lensa Helios-44M di atas meja kayu" },
  { src: "/images/preweding.jpg", alt: "Sesi pre-wedding pasangan di luar ruangan" },
  { src: "/images/camera.jpg", alt: "Tangan fotografer mengatur dial kamera di bawah cahaya sore" },
  { src: "/images/blog/wedding-tips.jpg", alt: "Dokumentasi momen pernikahan" },
]

export default async function Home() {
  const [portfolio, posts, reviews, faqs, services] = await Promise.all([
    getPortfolioItems(),
    getPublishedPosts(),
    getApprovedReviews(),
    getActiveFaqs(),
    getActiveServices(),
  ])

  const portfolioImages: MarqueeImage[] = portfolio
    .filter((item) => item.imageUrl && !item.imageUrl.includes("placeholder"))
    .slice(0, 4)
    .map((item) => ({
      src: thumbnailUrl(item.imageUrl, 900),
      alt: `${item.title} — ${item.category}`,
    }))

  const heroImages = [...portfolioImages, ...STUDIO_IMAGES].slice(0, 8)

  return (
    <>
      <JsonLd
        data={webPageSchema({
          path: "/",
          name: siteConfig.defaultTitle,
          description: siteConfig.description,
        })}
      />
      <Hero images={heroImages} />
      <PortfolioPreview items={portfolio} />
      <ServicesList services={services} />
      <Approach />
      <ReviewsSection reviews={reviews} />
      <JournalPreview posts={posts} />
      <FaqSection faqs={faqs} />
      <CtaBand />
    </>
  )
}
