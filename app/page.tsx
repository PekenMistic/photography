import Hero from "@/components/site/Hero"
import PortfolioPreview from "@/components/site/PortfolioPreview"
import Approach from "@/components/site/Approach"
import Specialties from "@/components/site/Specialties"
import ReviewsSection from "@/components/site/ReviewsSection"
import JournalPreview from "@/components/site/JournalPreview"
import FaqSection from "@/components/site/FaqSection"
import CtaBand from "@/components/site/CtaBand"
import { generateMetadata } from "@/lib/seo-config"

export const metadata = generateMetadata({
  description:
    "Madiun Photography — studio fotografi di Madiun untuk pernikahan, pre-wedding, potret, keluarga, acara, dan korporat.",
  url: "/",
})

export default function Home() {
  return (
    <>
      <Hero />
      <PortfolioPreview />
      <Approach />
      <Specialties />
      <ReviewsSection />
      <JournalPreview />
      <FaqSection />
      <CtaBand />
    </>
  )
}
