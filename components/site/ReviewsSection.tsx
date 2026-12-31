import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { AnimatedTestimonials, type TestimonialItem } from "@/components/ui/animated-testimonials"
import { formatDate } from "@/lib/site"
import type { ReviewData } from "@/lib/content"

export function toTestimonials(reviews: ReviewData[]): TestimonialItem[] {
  return reviews.map((review) => ({
    id: review.id,
    quote: review.content,
    name: review.clientName,
    designation: [review.serviceType, formatDate(review.createdAt)].filter(Boolean).join(" · ") || "Klien studio",
    rating: review.rating ?? undefined,
  }))
}

export default function ReviewsSection({ reviews }: { reviews: ReviewData[] }) {
  const approved = [...reviews]
    .sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0
      return bTime - aTime
    })
    .slice(0, 5)

  if (approved.length === 0) return null

  return (
    <section className="border-b border-border py-20 lg:py-28">
      <div className="container-page">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-accent">Ulasan</p>
            <h2 className="mt-4 font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
              Kata klien
            </h2>
          </div>
          <Link
            href="/reviews"
            className="group inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            Semua ulasan
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <AnimatedTestimonials testimonials={toTestimonials(approved)} autoplay className="mt-12" />
      </div>
    </section>
  )
}
