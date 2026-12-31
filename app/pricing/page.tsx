import Link from "next/link"
import { Check } from "lucide-react"
import PageHeader from "@/components/site/PageHeader"
import FaqSection from "@/components/site/FaqSection"
import CtaBand from "@/components/site/CtaBand"
import JsonLd from "@/components/JsonLd"
import { generateMetadata } from "@/lib/seo-config"
import { breadcrumbSchema, webPageSchema } from "@/lib/schema"
import { getActiveFaqs } from "@/lib/content"

export const dynamic = "force-dynamic"

const title = "Harga Paket Fotografi Madiun | Madiun Photography"
const description =
  "Kisaran harga paket fotografi Madiun Photography: Basic mulai Rp 800.000, Standard Rp 2.500.000, Premium Rp 5.000.000. Semua paket bisa disesuaikan."

export const metadata = generateMetadata({ title, description, path: "/pricing" })

const pricingPlans = [
  {
    name: "Basic",
    badge: null,
    price: "Rp 800.000",
    priceNote: "per sesi",
    description: "Untuk potret dan acara kecil.",
    features: ["Sesi foto 2 jam", "50 foto diedit", "Galeri daring", "Soft copy HD", "Revisi 1 kali"],
    cta: "Pilih paket Basic",
  },
  {
    name: "Standard",
    badge: "Paling populer",
    price: "Rp 2.500.000",
    priceNote: "per acara",
    description: "Untuk pernikahan dan acara besar.",
    features: [
      "Sesi foto 6 jam",
      "200 foto diedit",
      "Galeri daring premium",
      "Cetak foto 4R (20 lembar)",
      "Album 20×30 cm",
      "Revisi 2 kali",
      "Penyerahan 5 hari",
    ],
    cta: "Pilih paket Standard",
  },
  {
    name: "Premium",
    badge: "Terlengkap",
    price: "Rp 5.000.000",
    priceNote: "per acara",
    description: "Cakupan penuh untuk hari terpanjang.",
    features: [
      "Sesi foto sepanjang hari",
      "500+ foto diedit",
      "2 fotografer",
      "Video highlight 3 menit",
      "Album premium 30×40 cm",
      "Cetak foto besar (2 buah)",
      "Galeri daring eksklusif",
      "Revisi tanpa batas",
      "Penyerahan 3 hari",
    ],
    cta: "Pilih paket Premium",
  },
]

export default async function PricingPage() {
  const faqs = await getActiveFaqs()

  return (
    <div>
      <JsonLd data={webPageSchema({ path: "/pricing", name: title, description })} />
      <JsonLd
        data={breadcrumbSchema([{ name: "Beranda", path: "/" }, { name: "Harga", path: "/pricing" }])}
      />
      <PageHeader
        eyebrow="Harga"
        title="Paket dan kisaran harga fotografi di Madiun"
        lead="Harga yang tertulis di bawah adalah titik awal. Setelah kita berbicara soal tanggal dan kebutuhan, kami akan menyusun penawaran yang sesuai."
      />

      <section className="border-b border-border py-16 lg:py-24">
        <div className="container-page">
          <div className="grid items-stretch gap-5 lg:grid-cols-3">
            {pricingPlans.map((plan) => {
              const highlighted = Boolean(plan.badge)
              return (
                <article
                  key={plan.name}
                  className={
                    highlighted
                      ? "relative flex flex-col rounded-3xl border border-accent/60 bg-card p-6 text-card-foreground shadow-xl shadow-band/20 sm:p-8"
                      : "relative flex flex-col rounded-3xl border border-border bg-card p-6 text-card-foreground sm:p-8"
                  }
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="font-serif text-3xl tracking-tight text-foreground">{plan.name}</h2>
                    {plan.badge && (
                      <span className="rounded-full bg-accent/15 px-2.5 py-1 text-[11px] font-semibold text-accent">
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <p className="mt-6 font-serif text-4xl tracking-tight text-foreground">{plan.price}</p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                    {plan.priceNote}
                  </p>

                  <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{plan.description}</p>

                  <ul className="mt-6 flex flex-1 flex-col gap-2.5">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-sm text-foreground">
                        <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent" aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/book"
                    className={highlighted ? "btn-accent mt-8" : "btn-outline mt-8"}
                  >
                    {plan.cta}
                  </Link>
                </article>
              )
            })}
          </div>

          <p className="mt-12 max-w-2xl border-t border-border pt-6 text-sm leading-relaxed text-muted-foreground">
            Butuh paket khusus di luar ketiganya? Kami menyusun penawaran berdasarkan durasi,
            lokasi, dan jumlah foto yang Anda perlukan.{" "}
            <Link href="/contact" className="text-foreground underline underline-offset-4 hover:text-accent">
              Hubungi kami
            </Link>
            .
          </p>
        </div>
      </section>

      <FaqSection faqs={faqs} />
      <CtaBand />
    </div>
  )
}
