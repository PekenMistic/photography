import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

export default function CtaBand() {
  return (
    <section className="bg-band text-band-foreground">
      <div className="container-page grid gap-8 py-16 lg:grid-cols-12 lg:items-end lg:gap-10 lg:py-24">
        <div className="lg:col-span-7">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold">
            Booking
          </p>
          <h2 className="mt-5 font-serif text-4xl leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl">
            Mari bicarakan sesi Anda.
          </h2>
        </div>

        <div className="lg:col-span-5">
          <p className="max-w-sm text-sm leading-relaxed text-band-foreground/70 sm:text-base">
            Ceritakan tanggal, lokasi, dan suasana yang Anda bayangkan. Kami membalas
            melalui WhatsApp atau email.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/book"
              className="inline-flex items-center gap-1.5 rounded-sm bg-band-foreground px-5 py-3 text-sm font-medium text-band transition-colors hover:bg-band-foreground/85"
            >
              Booking sesi
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 rounded-sm border border-band-foreground/25 px-5 py-3 text-sm font-medium text-band-foreground transition-colors hover:bg-band-foreground/10"
            >
              Kirim pesan
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
