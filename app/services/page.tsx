import PageHeader from "@/components/site/PageHeader"
import ServicesList from "@/components/site/ServicesList"
import Approach from "@/components/site/Approach"
import FaqSection from "@/components/site/FaqSection"
import CtaBand from "@/components/site/CtaBand"
import JsonLd from "@/components/JsonLd"
import { generateMetadata } from "@/lib/seo-config"
import { breadcrumbSchema, serviceListSchema, webPageSchema } from "@/lib/schema"
import { getActiveFaqs, getActiveServices } from "@/lib/content"
import { serviceCategories } from "@/lib/site"

export const dynamic = "force-dynamic"

const title = "Layanan Fotografi di Madiun | Madiun Photography"
const description =
  "Layanan fotografi Madiun Photography di Madiun: pernikahan, pre-wedding, potret, keluarga, acara, dan korporat. Lihat rincian tiap jenis sesi."

export const metadata = generateMetadata({ title, description, path: "/services" })

export default async function ServicesPage() {
  const [services, faqs] = await Promise.all([getActiveServices(), getActiveFaqs()])
  const listedServices =
    services.length > 0
      ? services.map((service) => ({
          name: service.name,
          description: service.description || "Layanan fotografi sesuai kebutuhan sesi Anda.",
        }))
      : serviceCategories.map((service) => ({
          name: service.name,
          description: service.description,
        }))

  return (
    <div>
      <JsonLd data={webPageSchema({ path: "/services", name: title, description })} />
      <JsonLd data={breadcrumbSchema([{ name: "Beranda", path: "/" }, { name: "Layanan", path: "/services" }])} />
      <JsonLd data={serviceListSchema(listedServices)} />
      <PageHeader
        eyebrow="Layanan"
        title="Enam jenis sesi fotografi di Madiun, satu cara bekerja."
        lead="Pilih jenis sesi yang paling dekat dengan kebutuhan Anda. Setiap sesi bisa disesuaikan setelah kita berbicara."
      />
      <ServicesList services={services} showHeader={false} />
      <Approach priorityImage />
      <FaqSection faqs={faqs} />
      <CtaBand />
    </div>
  )
}
