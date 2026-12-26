import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import SmartImage from "@/components/SmartImage"
import { serviceCategories } from "@/lib/site"

export default function Hero() {
  return (
    <section className="border-b border-border">
      <div className="container-page grid gap-12 py-12 sm:py-16 lg:grid-cols-12 lg:gap-10 lg:py-20">
        <div className="order-2 flex flex-col justify-center lg:order-1 lg:col-span-6">
          <p className="eyebrow text-accent">Studio Fotografi · Madiun</p>

          <h1 className="mt-6 font-serif text-5xl leading-[0.95] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            Setiap momen di Madiun punya <em className="italic text-accent">cahayanya</em> sendiri.
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
            Madiun Photography mengabadikan pernikahan, potret, dan peristiwa dengan
            pendekatan editorial — sabar menunggu momen, teliti pada detail, dan jujur
            pada cerita.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              href="/book"
              className="inline-flex items-center gap-1.5 rounded-sm bg-foreground px-5 py-3 text-sm font-medium text-background transition-colors hover:bg-foreground/85"
            >
              Booking sesi
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/portfolio"
              className="group inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-4 hover:underline"
            >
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

        <div className="order-1 lg:order-2 lg:col-span-6">
          <figure>
            <div className="relative aspect-[4/5] overflow-hidden border border-border bg-muted sm:aspect-[5/4] lg:aspect-[4/5]">
              <SmartImage
                src="/images/photo.jpg"
                alt="Kamera film Zenit 11 dengan lensa Helios-44M di atas meja kayu"
                fill
                width={1200}
                height={1500}
                sizes="(min-width: 1024px) 45vw, 100vw"
                priority
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 flex items-center justify-between gap-4 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              <span>Fig. 01 — Zenit 11 · Helios-44M 58mm</span>
              <span className="text-accent">Arsip studio</span>
            </figcaption>
          </figure>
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
