import type { Metadata } from "next"
import ReviewsContent from "@/components/site/ReviewsContent"
import { generateMetadata } from "@/lib/seo-config"

export const metadata: Metadata = generateMetadata({
  title: "Ulasan Klien",
  description:
    "Ulasan dan pengalaman klien yang pernah memotret bersama Madiun Photography.",
  url: "/reviews",
})

export default function ReviewsPage() {
  return <ReviewsContent />
}
