"use client"

import { Star } from "lucide-react"
import PageHeader from "@/components/site/PageHeader"
import ReviewForm from "@/components/ReviewForm"
import CtaBand from "@/components/site/CtaBand"
import { useDatabase } from "@/lib/database-context"
import { formatDate } from "@/lib/site"

export default function ReviewsPage() {
  const { reviews, loading } = useDatabase()

  const approvedReviews = reviews
    .filter((review) => review.approved)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const averageRating =
    approvedReviews.length > 0
      ? approvedReviews.reduce((sum, review) => sum + (review.rating || 0), 0) / approvedReviews.length
      : null

  return (
    <div>
      <PageHeader
        eyebrow="Ulasan"
        title="Kata klien"
        lead="Pengalaman dari klien yang pernah memotret bersama Madiun Photography."
      />

      <section className="border-b border-border py-14 lg:py-20">
        <div className="container-page">
          {loading ? (
            <div className="grid gap-8 md:grid-cols-3" aria-hidden="true">
              {[0, 1, 2].map((index) => (
                <div key={index} className="animate-pulse border-t border-border pt-6">
                  <div className="h-4 w-24 bg-muted" />
                  <div className="mt-4 h-6 w-2/3 bg-muted" />
                  <div className="mt-3 h-4 w-full bg-muted" />
                  <div className="mt-2 h-4 w-5/6 bg-muted" />
                </div>
              ))}
            </div>
          ) : approvedReviews.length === 0 ? (
            <div className="max-w-md">
              <p className="font-serif text-2xl text-foreground">Belum ada ulasan yang ditampilkan</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Ulasan yang dikirim klien akan muncul di sini setelah ditinjau oleh studio.
              </p>
            </div>
          ) : (
            <>
              {averageRating !== null && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <p className="font-serif text-3xl tracking-tight text-foreground">
                    {averageRating.toFixed(1)}
                    <span className="text-xl text-muted-foreground"> / 5</span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    rata-rata dari {approvedReviews.length} ulasan
                  </p>
                </div>
              )}

              <ul className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-3">
                {approvedReviews.map((review) => (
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
                    <span className="sr-only">Rating {review.rating || 0} dari 5</span>
                    {review.title && (
                      <h2 className="mt-4 font-serif text-2xl tracking-tight text-foreground">
                        {review.title}
                      </h2>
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
            </>
          )}
        </div>
      </section>

      <section className="border-b border-border bg-muted/40 py-14 lg:py-20">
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
            <ReviewForm />
          </div>
        </div>
      </section>

      <CtaBand />
    </div>
  )
}
