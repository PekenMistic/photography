import type { Metadata } from "next"
import ReviewsContent from "@/components/site/ReviewsContent"
import JsonLd from "@/components/JsonLd"
import { generateMetadata } from "@/lib/seo-config"
import { breadcrumbSchema, webPageSchema } from "@/lib/schema"
import { getApprovedReviews } from "@/lib/content"
import { isTurnstileConfigured } from "@/lib/turnstile"

export const dynamic = "force-dynamic"

const title = "Ulasan Klien Madiun Photography | Studio Foto Madiun"
const description =
  "Ulasan dan pengalaman klien yang pernah memotret bersama Madiun Photography — pernikahan, pre-wedding, potret, keluarga, dan acara di Madiun."

export const metadata: Metadata = generateMetadata({ title, description, path: "/reviews" })

export default async function ReviewsPage() {
  const reviews = await getApprovedReviews()

  return (
    <>
      <JsonLd
        data={webPageSchema({
          path: "/reviews",
          name: title,
          description,
          type: "CollectionPage",
        })}
      />
      <JsonLd
        data={breadcrumbSchema([{ name: "Beranda", path: "/" }, { name: "Ulasan", path: "/reviews" }])}
      />
      <ReviewsContent
        reviews={reviews}
        turnstileSiteKey={
          isTurnstileConfigured() ? process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY : undefined
        }
      />
    </>
  )
}
