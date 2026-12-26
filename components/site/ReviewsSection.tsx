import { Star } from "lucide-react"
import { formatDate } from "@/lib/site"
import type { ReviewData } from "@/lib/content"

export default function ReviewsSection({ reviews }: { reviews: ReviewData[] }) {
  const approved = [...reviews]
    .sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0
      return bTime - aTime
    })
    .slice(0, 3)

  if (approved.length === 0) return null

  return (
    <section className="border-b border-border py-20 lg:py-28">
      <div className="container-page">
        <p className="eyebrow text-accent">Ulasan</p>
        <h2 className="mt-4 font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
          Kata klien
        </h2>

        <ul className="mt-12 grid gap-x-8 gap-y-10 md:grid-cols-3">
          {approved.map((review) => (
            <li key={review.id} className="border-t border-border pt-6">
              <div className="flex items-center gap-1" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    className={
                      index < (review.rating || 0)
                        ? "h-4 w-4 fill-accent text-accent"
                        : "h-4 w-4 text-border"
                    }
                  />
                ))}
              </div>
              <span className="sr-only">
                Rating {review.rating || 0} dari 5
              </span>
              {review.title && (
                <h3 className="mt-4 font-serif text-2xl tracking-tight text-foreground">
                  {review.title}
                </h3>
              )}
              <blockquote className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {review.content}
              </blockquote>
              <p className="mt-5 text-sm font-medium text-foreground">{review.clientName}</p>
              <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                {[review.serviceType, formatDate(review.createdAt)].filter(Boolean).join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
