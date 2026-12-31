import BookingWizard from "@/components/booking/BookingWizard"
import type { ServiceData } from "@/lib/content"

/**
 * Form booking untuk halaman /book. Memakai wizard tiga langkah yang sama
 * dengan dialog booking di header.
 */
export default function BookingForm({
  services,
  turnstileSiteKey,
  whatsapp,
}: {
  services: ServiceData[]
  turnstileSiteKey?: string
  whatsapp?: string
}) {
  return (
    <div className="rounded-3xl border border-border bg-card p-5 text-card-foreground sm:p-8">
      <BookingWizard services={services} turnstileSiteKey={turnstileSiteKey} whatsapp={whatsapp} />
    </div>
  )
}
