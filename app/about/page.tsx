import Link from "next/link"
import { ArrowUpRight, Check } from "lucide-react"
import SmartImage from "@/components/SmartImage"
import PageHeader from "@/components/site/PageHeader"
import Specialties from "@/components/site/Specialties"
import CtaBand from "@/components/site/CtaBand"
import JsonLd from "@/components/JsonLd"
import { studioValues } from "@/lib/site"
import { generateMetadata } from "@/lib/seo-config"
import { breadcrumbSchema, webPageSchema } from "@/lib/schema"

const title = "Tentang Studio Fotografi Madiun | Madiun Photography"
const description =
  "Kenali Madiun Photography — studio fotografi di Kota Madiun dengan pendekatan editorial untuk pernikahan, pre-wedding, potret, keluarga, dan acara."

export const metadata = generateMetadata({ title, description, path: "/about" })

export default function AboutPage() {
  return (
    <div>
      <JsonLd data={webPageSchema({ path: "/about", name: title, description, type: "AboutPage" })} />
      <JsonLd
        data={breadcrumbSchema([{ name: "Beranda", path: "/" }, { name: "Tentang", path: "/about" }])}
      />
      <PageHeader
        eyebrow="Tentang"
        title="Fotografi di Madiun yang dikerjakan dengan sabar."
        lead="Madiun Photography adalah studio fotografi di Kota Madiun. Kami bekerja dalam tim kecil agar setiap klien tetap terhubung dengan fotografer yang memotret sesinya."
      />

      <section className="border-b border-border py-16 lg:py-24">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-10">
          <figure className="lg:col-span-5">
            <div className="relative aspect-[3/4] overflow-hidden border border-border bg-muted">
              <SmartImage
                src="/images/preweding.jpg"
                alt="Pasangan pengantin adat Jawa berfoto pre-wedding di kawasan pegunungan"
                fill
                width={900}
                height={1200}
                priority
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover object-top"
              />
            </div>
            <figcaption className="mt-3 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Fig. 03 — Sesi pre-wedding
            </figcaption>
          </figure>

          <div className="lg:col-span-6 lg:col-start-7">
            <div className="space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              <p>
                Semuanya berawal dari kebiasaan sederhana: mendokumentasikan acara keluarga dan
                pertemuan kecil di sekitar Madiun. Dari sana kami belajar bahwa foto yang paling
                sering dilihat kembali bukanlah yang paling rumit, melainkan yang berhasil
                menangkap suasana.
              </p>
              <p>
                Karena itu kami memilih bekerja dengan tenang. Kami mengamati lebih dulu,
                memotret pada saat yang tepat, lalu menyeleksi setiap bingkai satu per satu
                sebelum diserahkan kepada Anda.
              </p>
            </div>

            <ul className="mt-10 grid gap-3 border-t border-border pt-8">
              {studioValues.map((value) => (
                <li key={value} className="flex items-start gap-3 text-sm text-foreground sm:text-base">
                  <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent" aria-hidden="true" />
                  <span>{value}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/book"
              className="mt-10 inline-flex items-center gap-1.5 rounded-sm bg-foreground px-5 py-3 text-sm font-medium text-background transition-colors hover:bg-foreground/85"
            >
              Booking sesi
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <Specialties />
      <CtaBand />
    </div>
  )
}
