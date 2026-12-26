"use client"

import Link from "next/link"
import { Check } from "lucide-react"
import { useDatabase } from "@/lib/database-context"
import { formatPrice, serviceCategories } from "@/lib/site"

export default function ServicesList() {
  const { services, loading } = useDatabase()
  const activeServices = services.filter((service) => service.active)

  return (
    <section className="border-b border-border py-16 lg:py-20">
      <div className="container-page">
        {loading ? (
          <div className="space-y-10" aria-hidden="true">
            {[0, 1, 2].map((index) => (
              <div key={index} className="animate-pulse border-t border-border pt-6">
                <div className="h-8 w-56 bg-muted" />
                <div className="mt-4 h-4 w-full max-w-xl bg-muted" />
                <div className="mt-2 h-4 w-2/3 max-w-md bg-muted" />
              </div>
            ))}
          </div>
        ) : activeServices.length > 0 ? (
          <div>
            {activeServices.map((service) => {
              const price = formatPrice(service.priceFrom ?? "")
              return (
                <article
                  key={service.id}
                  id={service.id}
                  className="grid gap-6 border-t border-border py-8 sm:grid-cols-[1fr_11rem] sm:gap-10"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h2 className="font-serif text-2xl tracking-tight text-foreground sm:text-3xl">
                        {service.name}
                      </h2>
                      {service.popular && <span className="eyebrow text-accent">Populer</span>}
                    </div>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {service.description || "Layanan fotografi sesuai kebutuhan sesi Anda."}
                    </p>
                    {(service.features || []).length > 0 && (
                      <ul className="mt-5 grid gap-x-6 gap-y-2 text-sm text-muted-foreground sm:grid-cols-2">
                        {(service.features || []).map((feature) => (
                          <li key={feature} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent" aria-hidden="true" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="sm:text-right">
                    <p className="eyebrow">Mulai dari</p>
                    <p className="mt-1.5 font-serif text-2xl tracking-tight text-foreground">
                      {price ?? "Hubungi kami"}
                    </p>
                    {service.duration && (
                      <p className="mt-1 text-xs text-muted-foreground">{service.duration}</p>
                    )}
                    <Link
                      href="/book"
                      className="mt-4 inline-flex items-center rounded-sm border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-foreground"
                    >
                      Booking
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div>
            {serviceCategories.map((service) => (
              <div
                key={service.name}
                className="grid gap-2 border-t border-border py-7 sm:grid-cols-[13rem_1fr] sm:gap-8"
              >
                <h2 className="font-serif text-2xl tracking-tight text-foreground sm:text-3xl">
                  {service.name}
                </h2>
                <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
