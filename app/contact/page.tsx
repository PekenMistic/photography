import ContactSection from "@/components/site/ContactSection"
import FaqSection from "@/components/site/FaqSection"
import JsonLd from "@/components/JsonLd"
import { generateMetadata } from "@/lib/seo-config"
import { breadcrumbSchema, webPageSchema } from "@/lib/schema"
import { getActiveFaqs, getWhatsAppNumber } from "@/lib/content"
import { isTurnstileConfigured } from "@/lib/turnstile"

export const dynamic = "force-dynamic"

const title = "Hubungi Studio Foto Madiun | Madiun Photography"
const description =
  "Hubungi Madiun Photography lewat WhatsApp, email, atau formulir kontak. Ceritakan momen yang ingin Anda abadikan di Madiun dan sekitarnya."

export const metadata = generateMetadata({ title, description, path: "/contact" })

export default async function ContactPage() {
  const [whatsapp, faqs] = await Promise.all([getWhatsAppNumber(), getActiveFaqs()])

  return (
    <>
      <JsonLd
        data={webPageSchema({ path: "/contact", name: title, description, type: "ContactPage" })}
      />
      <JsonLd
        data={breadcrumbSchema([{ name: "Beranda", path: "/" }, { name: "Kontak", path: "/contact" }])}
      />
      <ContactSection
        whatsapp={whatsapp}
        turnstileSiteKey={
          isTurnstileConfigured() ? process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY : undefined
        }
      />
      <FaqSection faqs={faqs} />
    </>
  )
}
