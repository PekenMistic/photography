import type { Metadata } from "next"
import ContactSection from "@/components/site/ContactSection"
import { generateMetadata } from "@/lib/seo-config"

export const metadata: Metadata = generateMetadata({
  title: "Kontak",
  description:
    "Hubungi Madiun Photography lewat WhatsApp, email, atau formulir kontak. Ceritakan momen yang ingin Anda abadikan.",
  url: "/contact",
})

export default function ContactPage() {
  return <ContactSection />
}
