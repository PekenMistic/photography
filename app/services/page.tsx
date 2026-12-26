import PageHeader from "@/components/site/PageHeader"
import ServicesList from "@/components/site/ServicesList"
import Approach from "@/components/site/Approach"
import FaqSection from "@/components/site/FaqSection"
import CtaBand from "@/components/site/CtaBand"
import { generateMetadata } from "@/lib/seo-config"

export const metadata = generateMetadata({
  title: "Layanan",
  description:
    "Layanan fotografi Madiun Photography: wedding, pre-wedding, potret, keluarga, acara, dan korporat di Madiun dan sekitarnya.",
  url: "/services",
})

export default function ServicesPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Layanan"
        title="Enam jenis sesi, satu cara bekerja."
        lead="Pilih jenis sesi yang paling dekat dengan kebutuhan Anda. Setiap sesi bisa disesuaikan setelah kita berbicara."
      />
      <ServicesList />
      <Approach />
      <FaqSection />
      <CtaBand />
    </div>
  )
}
