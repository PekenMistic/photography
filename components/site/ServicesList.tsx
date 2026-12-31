"use client"

import { useMemo, useState } from "react"
import { ArrowUpRight, Check, MessageCircle } from "lucide-react"
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card"
import { Modal, ModalContent, ModalHeader } from "@/components/ui/animated-modal"
import SmartImage from "@/components/SmartImage"
import { useBooking } from "@/components/booking/BookingProvider"
import { formatPrice, serviceCategories, site, whatsappLink } from "@/lib/site"
import type { ServiceData } from "@/lib/content"
import { cn } from "@/lib/utils"

type ServiceEntry = {
  id: string
  name: string
  description: string | null
  priceFrom: string | null
  duration: string | null
  features: string[]
  category: string | null
  imageUrl: string | null
  popular: boolean
  /** Diisi hanya untuk layanan yang benar-benar tersimpan di tabel services. */
  serviceId?: string
}

function toEntry(service: ServiceData): ServiceEntry {
  return {
    id: service.id,
    name: service.name,
    description: service.description,
    priceFrom: service.priceFrom,
    duration: service.duration,
    features: service.features ?? [],
    category: service.category,
    imageUrl: service.imageUrl,
    popular: service.popular,
    serviceId: service.id,
  }
}

const CATEGORY_FALLBACK: ServiceEntry[] = serviceCategories.map((category) => ({
  id: `category-${category.name}`,
  name: category.name,
  description: category.description,
  priceFrom: null,
  duration: null,
  features: [],
  category: "Jenis sesi",
  imageUrl: null,
  popular: false,
}))

export default function ServicesList({
  services,
  showHeader = true,
}: {
  services: ServiceData[]
  showHeader?: boolean
}) {
  const { openBooking } = useBooking()
  const [selected, setSelected] = useState<ServiceEntry | null>(null)

  const activeServices = useMemo(
    () => services.filter((service) => service.active).map(toEntry),
    [services],
  )
  const usingFallback = activeServices.length === 0
  const entries = usingFallback ? CATEGORY_FALLBACK : activeServices

  const whatsappHref = whatsappLink(
    undefined,
    "Halo Madiun Photography, saya ingin bertanya tentang layanan dan paket sesi fotografi.",
  )

  return (
    <section className={cn("border-b border-border", showHeader ? "py-16 lg:py-24" : "py-12 lg:py-16")}>
      <div className="container-page">
        {showHeader && (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow text-accent">Layanan</p>
              <h2 className="mt-4 font-serif text-4xl leading-[1.02] tracking-tight text-foreground sm:text-5xl">
                Enam cara memotret, satu cara bekerja.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-base">
              Arahkan kursor ke kartu untuk melihatnya bergerak, lalu klik untuk membaca detail
              sesi dan memesan langsung.
            </p>
          </div>
        )}

        <ul
          className={cn(
            "grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3",
            showHeader ? "mt-12" : "mt-0",
          )}
        >
          {entries.map((entry) => {
            const price = entry.priceFrom ? formatPrice(entry.priceFrom) : null
            return (
              <li key={entry.id} className="h-full">
                <CardContainer containerClassName="h-full py-0" className="h-full w-full py-0">
                  <CardBody className="h-full w-full">
                    <button
                      type="button"
                      onClick={() => setSelected(entry)}
                      aria-haspopup="dialog"
                      className="group relative flex h-full min-h-[20rem] w-full flex-col gap-4 rounded-2xl border border-border bg-card p-6 text-left text-card-foreground transition-colors duration-200 hover:border-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      {entry.imageUrl && (
                        <CardItem as="span" translateZ={36} className="block w-full overflow-hidden rounded-xl">
                          <SmartImage
                            src={entry.imageUrl}
                            alt={entry.name}
                            width={640}
                            height={400}
                            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                            className="aspect-[16/10] w-full object-cover"
                          />
                        </CardItem>
                      )}

                      <span className="flex flex-1 flex-col gap-3">
                        <CardItem
                          as="span"
                          translateZ={48}
                          className="flex items-center justify-between gap-3"
                        >
                          <span className="eyebrow text-accent">{entry.category || "Sesi foto"}</span>
                          {entry.popular && (
                            <span className="rounded-full bg-accent/15 px-2.5 py-1 text-[11px] font-semibold text-accent">
                              Populer
                            </span>
                          )}
                        </CardItem>

                        <CardItem as="span" translateZ={60} className="block">
                          <span className="block font-serif text-2xl leading-tight tracking-tight sm:text-3xl">
                            {entry.name}
                          </span>
                        </CardItem>

                        {entry.description && (
                          <CardItem as="span" translateZ={52} className="block">
                            <span className="truncate-3 block text-sm leading-relaxed text-muted-foreground">
                              {entry.description}
                            </span>
                          </CardItem>
                        )}
                      </span>

                      <CardItem
                        as="span"
                        translateZ={70}
                        className="mt-auto flex w-full items-end justify-between gap-4 border-t border-border pt-4"
                      >
                        <span className="flex flex-col">
                          {price ? (
                            <>
                              <span className="eyebrow">Mulai dari</span>
                              <span className="mt-1 font-serif text-xl tracking-tight">{price}</span>
                            </>
                          ) : (
                            <span className="text-xs leading-relaxed text-muted-foreground">
                              Harga sesuai kebutuhan sesi
                            </span>
                          )}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-accent">
                          Detail
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </CardItem>
                    </button>
                  </CardBody>
                </CardContainer>
              </li>
            )
          })}
        </ul>

        {usingFallback && (
          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-border bg-muted/40 p-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl leading-relaxed">
              Paket dan harga rinci per layanan belum dipublikasikan. Ceritakan kebutuhan Anda, kami
              siapkan penawaran yang sesuai dengan tanggal dan durasi acara.
            </p>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline flex-shrink-0"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Tanya lewat WhatsApp
            </a>
          </div>
        )}
      </div>

      <Modal
        open={selected !== null}
        onOpenChange={(open) => !open && setSelected(null)}
        label={selected ? `Detail layanan ${selected.name}` : "Detail layanan"}
      >
        {selected && (
          <ModalContent>
            <ModalHeader
              eyebrow={selected.category || "Layanan"}
              title={selected.name}
              description={selected.description || undefined}
            />

            {(selected.priceFrom || selected.duration) && (
              <dl className="mt-6 grid gap-4 rounded-2xl border border-border bg-muted/40 p-4 sm:grid-cols-3">
                <div>
                  <dt className="eyebrow">Mulai dari</dt>
                  <dd className="mt-1.5 font-serif text-2xl tracking-tight text-foreground">
                    {selected.priceFrom ? formatPrice(selected.priceFrom) ?? "Hubungi kami" : "Hubungi kami"}
                  </dd>
                </div>
                {selected.duration && (
                  <div>
                    <dt className="eyebrow">Durasi</dt>
                    <dd className="mt-1.5 text-sm text-foreground">{selected.duration}</dd>
                  </div>
                )}
                {selected.popular && (
                  <div>
                    <dt className="eyebrow">Catatan</dt>
                    <dd className="mt-1.5 text-sm text-accent">Paling sering dipilih</dd>
                  </div>
                )}
              </dl>
            )}

            {selected.features.length > 0 && (
              <div className="mt-6">
                <h3 className="eyebrow">Yang Anda dapatkan</h3>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {selected.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-foreground">
                      <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selected.features.length === 0 && !selected.priceFrom && (
              <p className="mt-6 rounded-2xl border border-border bg-muted/40 p-4 text-sm leading-relaxed text-muted-foreground">
                Detail paket untuk sesi ini disusun bersama setelah kami memahami tanggal, durasi,
                dan lokasinya. Ajukan jadwal, lalu kita bicarakan lewat WhatsApp atau email.
              </p>
            )}

            <div className="mt-7 flex flex-wrap gap-3 border-t border-border pt-5">
              <button
                type="button"
                className="btn-accent"
                onClick={() => {
                  const entry = selected
                  setSelected(null)
                  openBooking({ serviceId: entry.serviceId, serviceName: entry.name })
                }}
              >
                Pesan sesi ini
              </button>
              <a
                href={whatsappLink(
                  undefined,
                  `Halo Madiun Photography, saya ingin bertanya tentang layanan ${selected.name}.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Tanya lewat WhatsApp
              </a>
            </div>
          </ModalContent>
        )}
      </Modal>
    </section>
  )
}
