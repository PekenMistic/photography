import { Star } from "lucide-react"
import PageHeader from "@/components/site/PageHeader"
import ReviewForm from "@/components/ReviewForm"
import CtaBand from "@/components/site/CtaBand"
import { toTestimonials } from "@/components/site/ReviewsSection"
import { AnimatedTestimonials } from "@/components/ui/animated-testimonials"
import { formatDate } from "@/lib/site"
import type { ReviewData } from "@/lib/content"

export default function ReviewsContent({
  reviews,
  turnstileSiteKey,
}: {
  reviews: ReviewData[]
  turnstileSiteKey?: string
}) {
  const approvedReviews = [...reviews].sort((a, b) => {
    const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0
    const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0
    return bTime - aTime
  })

  const rated = approvedReviews.filter((review) => (review.rating || 0) > 0)
  const averageRating =
    rated.length > 0 ? rated.reduce((sum, review) => sum + (review.rating || 0), 0) / rated.length : null

  return (
    <div>
      <PageHeader
        eyebrow="Ulasan"
        title="Ulasan klien Madiun Photography"
        lead="Pengalaman dari klien yang pernah memotret bersama Madiun Photography."
      />

      <section className="border-b border-border py-14 lg:py-20">
        <div className="container-page">
          {approvedReviews.length === 0 ? (
            <div className="max-w-xl rounded-3xl border border-border bg-card p-6 text-card-foreground sm:p-8">
              <p className="font-serif text-2xl leading-tight text-foreground sm:text-3xl">
                Belum ada ulasan yang ditampilkan
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Ulasan yang dikirim klien akan muncul di sini setelah ditinjau oleh studio. Sudah
                pernah memotret bersama kami? Ceritakan pengalaman Anda di formulir di bawah.
              </p>
              <a href="#tulis-ulasan" className="btn-accent mt-6">
                <Star className="h-4 w-4" aria-hidden="true" />
                Tulis ulasan pertama
              </a>
            </div>
          ) : (
            <>
              {averageRating !== null && (
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-border bg-muted/40 px-5 py-4">
                  <p className="font-serif text-4xl tracking-tight text-foreground">
                    {averageRating.toFixed(1)}
                    <span className="text-xl text-muted-foreground"> / 5</span>
                  </p>
                  <div>
                    <div className="flex items-center gap-0.5" aria-hidden="true">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star
                          key={index}
                          className={
                            index < Math.round(averageRating)
                              ? "h-4 w-4 fill-accent text-accent"
                              : "h-4 w-4 text-border"
                          }
                        />
                      ))}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      rata-rata dari {rated.length} ulasan
                    </p>
                  </div>
                </div>
              )}

              <AnimatedTestimonials
                testimonials={toTestimonials(approvedReviews)}
                autoplay
                className="mt-12"
              />

              <ul className="mt-14 grid gap-x-8 gap-y-8 border-t border-border pt-8 sm:grid-cols-2 lg:grid-cols-3">
                {approvedReviews.map((review) => (
                  <li key={review.id}>
                    <div className="flex items-center gap-1" aria-hidden="true">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star
                          key={index}
                          className={
                            index < (review.rating || 0)
                              ? "h-3.5 w-3.5 fill-accent text-accent"
                              : "h-3.5 w-3.5 text-border"
                          }
                        />
                      ))}
                    </div>
                    <span className="sr-only">Rating {review.rating || 0} dari 5</span>
                    {review.title && (
                      <h2 className="mt-2 font-serif text-xl tracking-tight text-foreground">
                        {review.title}
                      </h2>
                    )}
                    <p className="truncate-3 mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {review.content}
                    </p>
                    <p className="mt-3 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                      {[review.clientName, formatDate(review.createdAt)].filter(Boolean).join(" · ")}
                    </p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      <section id="tulis-ulasan" className="scroll-mt-24 border-b border-border bg-muted/40 py-14 lg:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-accent">Bagikan pengalaman</p>
            <h2 className="mt-4 font-serif text-3xl leading-[1.05] tracking-tight text-foreground sm:text-4xl">
              Sudah memotret bersama kami?
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-base">
              Ceritakan pengalaman Anda. Setiap ulasan dibaca langsung oleh tim kami dan
              ditampilkan setelah ditinjau.
            </p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <div className="rounded-3xl border border-border bg-card p-5 text-card-foreground sm:p-8">
              <ReviewForm turnstileSiteKey={turnstileSiteKey} />
            </div>
          </div>
        </div>
      </section>

      <CtaBand />
    </div>
  )
}
