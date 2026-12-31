"use client"

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import { Modal, ModalContent, ModalHeader } from "@/components/ui/animated-modal"
import BookingWizard from "@/components/booking/BookingWizard"
import type { ServiceData } from "@/lib/content"

export interface BookingPreset {
  serviceId?: string
  serviceName?: string
}

interface BookingContextValue {
  /** Buka dialog booking, opsional dengan layanan yang sudah dipilih. */
  openBooking: (preset?: BookingPreset) => void
  closeBooking: () => void
}

const BookingContext = createContext<BookingContextValue | null>(null)

export function useBooking() {
  const context = useContext(BookingContext)
  if (!context) throw new Error("useBooking must be used within a BookingProvider")
  return context
}

export function BookingProvider({
  children,
  whatsapp,
  services = [],
  turnstileSiteKey,
}: {
  children: ReactNode
  whatsapp?: string
  services?: ServiceData[]
  turnstileSiteKey?: string
}) {
  const [open, setOpen] = useState(false)
  const [preset, setPreset] = useState<BookingPreset>({})
  const [session, setSession] = useState(0)

  const openBooking = useCallback((nextPreset?: BookingPreset) => {
    setPreset(nextPreset ?? {})
    setSession((value) => value + 1)
    setOpen(true)
  }, [])

  const closeBooking = useCallback(() => setOpen(false), [])

  const value = useMemo(() => ({ openBooking, closeBooking }), [openBooking, closeBooking])

  return (
    <BookingContext.Provider value={value}>
      {children}

      <Modal open={open} onOpenChange={setOpen} label="Formulir booking sesi fotografi">
        <ModalContent>
          <ModalHeader
            eyebrow="Booking"
            title="Ajukan jadwal sesi"
            description="Tiga langkah singkat. Kami akan membaca kebutuhan Anda lalu menghubungi lewat WhatsApp atau email."
          />
          <BookingWizard
            key={session}
            className="mt-6"
            services={services}
            whatsapp={whatsapp}
            turnstileSiteKey={turnstileSiteKey}
            initialServiceId={preset.serviceId}
            initialServiceName={preset.serviceName}
          />
        </ModalContent>
      </Modal>
    </BookingContext.Provider>
  )
}
