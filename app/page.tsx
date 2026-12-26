import Hero from "@/components/site/Hero"
import PortfolioPreview from "@/components/site/PortfolioPreview"
import Approach from "@/components/site/Approach"
import Specialties from "@/components/site/Specialties"
import ReviewsSection from "@/components/site/ReviewsSection"
import JournalPreview from "@/components/site/JournalPreview"
import FaqSection from "@/components/site/FaqSection"
import CtaBand from "@/components/site/CtaBand"
import JsonLd from "@/components/JsonLd"
import { generateMetadata, siteConfig } from "@/lib/seo-config"
import { webPageSchema } from "@/lib/schema"
import {
  getActiveFaqs,
  getApprovedReviews,
  getPortfolioItems,
  getPublishedPosts,
} from "@/lib/content"

export const dynamic = "force-dynamic"

export const metadata = generateMetadata({
  path: "/",
  title: siteConfig.defaultTitle,
  description: siteConfig.description,
})

export default async function Home() {
  const [portfolio, posts, reviews, faqs] = await Promise.all([
    getPortfolioItems(),
    getPublishedPosts(),
    getApprovedReviews(),
    getActiveFaqs(),
  ])

  return (
    <>
      <JsonLd
        data={webPageSchema({
          path: "/",
          name: siteConfig.defaultTitle,
          description: siteConfig.description,
        })}
      />
      <Hero />
      <PortfolioPreview items={portfolio} />
      <Approach />
      <Specialties />
      <ReviewsSection reviews={reviews} />
      <JournalPreview posts={posts} />
      <FaqSection faqs={faqs} />
      <CtaBand />
    </>
  )
}
