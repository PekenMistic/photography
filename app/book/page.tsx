import Link from "next/link"
import PageHeader from "@/components/site/PageHeader"
import BookingForm from "@/components/site/BookingForm"
import FaqSection from "@/components/site/FaqSection"
import JsonLd from "@/components/JsonLd"
import { processSteps, site } from "@/lib/site"
import { generateMetadata } from "@/lib/seo-config"
import { breadcrumbSchema, webPageSchema } from "@/lib/schema"
import { getActiveFaqs, getActiveServices, getWhatsAppNumber } from "@/lib/content"
import { isTurnstileConfigured } from "@/lib/turnstile"

export const dynamic = "force-dynamic"

const title = "Booking Sesi Fotografi Madiun | Madiun Photography"
const description =
  "Ajukan jadwal sesi fotografi bersama Madiun Photography. Isi detail acara, lalu kami menghubungi Anda lewat WhatsApp atau email untuk konfirmasi."

export const metadata = generateMetadata({ title, description, path: "/book" })

export default async function BookPage() {
  const [services, faqs, whatsapp] = await Promise.all([
    getActiveServices(),
    getActiveFaqs(),
    getWhatsAppNumber(),
  ])

  return (
    <div>
      <JsonLd data={webPageSchema({ path: "/book", name: title, description })} />
      <JsonLd
        data={breadcrumbSchema([{ name: "Beranda", path: "/" }, { name: "Booking", path: "/book" }])}
      />
      <PageHeader
        eyebrow="Booking"
        title="Ajukan jadwal sesi fotografi di Madiun."
        lead="Tiga langkah singkat. Kami akan membaca kebutuhan Anda lalu menghubungi lewat WhatsApp atau email untuk konfirmasi jadwal dan penawaran."
      />

      <section className="border-b border-border py-14 lg:py-20">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <BookingForm
              services={services}
              whatsapp={whatsapp}
              turnstileSiteKey={
                isTurnstileConfigured() ? process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY : undefined
              }
            />
          </div>

          <aside className="lg:col-span-4 lg:col-start-9">
            <p className="eyebrow text-accent">Setelah dikirim</p>
            <ol className="mt-5">
              {processSteps.map((step) => (
                <li key={step.number} className="grid grid-cols-[2.5rem_1fr] gap-3 border-t border-border py-5">
                  <span className="font-serif text-xl leading-none text-accent" aria-hidden="true">
                    {step.number}
                  </span>
                  <div>
                    <h2 className="font-serif text-xl tracking-tight text-foreground">{step.title}</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
              Ingin bertanya lebih dulu? Lihat{" "}
              <Link href="/pricing" className="text-foreground underline underline-offset-4 hover:text-accent">
                kisaran harga
              </Link>{" "}
              atau{" "}
              <a href={`mailto:${site.email}`} className="text-foreground underline underline-offset-4 hover:text-accent">
                kirim email
              </a>
              .
            </p>
          </aside>
        </div>
      </section>

      <FaqSection faqs={faqs} />
    </div>
  )
}
