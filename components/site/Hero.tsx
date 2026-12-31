import Link from "next/link"
import { ArrowRight } from "lucide-react"
import HeroGallery from "@/components/site/HeroGallery"
import BookingButton from "@/components/booking/BookingButton"
import { serviceCategories } from "@/lib/site"
import type { MarqueeImage } from "@/components/ui/3d-marquee"

export default function Hero({ images }: { images: MarqueeImage[] }) {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-20">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="eyebrow text-accent">Studio Fotografi · Madiun</p>

          <h1 className="mt-6 font-serif text-5xl leading-[0.95] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            Setiap momen di Madiun punya <em className="italic text-accent">cahayanya</em> sendiri.
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
            Madiun Photography mengabadikan pernikahan, potret, dan peristiwa dengan
            pendekatan editorial — sabar menunggu momen, teliti pada detail, dan jujur
            pada cerita.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <BookingButton label="Booking sesi" />
            <Link href="/portfolio" className="btn-outline group">
              Lihat portofolio
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <dl className="mt-12 grid max-w-md grid-cols-2 gap-x-8 gap-y-5 border-t border-border pt-6 text-sm">
            <div>
              <dt className="eyebrow">Melayani</dt>
              <dd className="mt-2 text-foreground">Madiun &amp; sekitarnya</dd>
            </div>
            <div>
              <dt className="eyebrow">Jenis sesi</dt>
              <dd className="mt-2 text-foreground">Pernikahan, potret, acara</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-6">
          <HeroGallery images={images} />
        </div>
      </div>

      <div className="border-t border-border">
        <ul className="container-page flex flex-wrap items-center gap-x-7 gap-y-2 py-4 text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
          {serviceCategories.map((service) => (
            <li key={service.name}>{service.name}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
