"use client"

import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { useDatabase } from "@/lib/database-context"
import {
  formatDisplayPhone,
  navigation,
  serviceCategories,
  site,
  whatsappLink,
} from "@/lib/site"

const Footer = () => {
  const { settings } = useDatabase()
  const whatsappSetting = settings.find((setting) => setting.key === "contact_whatsapp")?.value
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-background">
      <div className="container-page py-16 lg:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-serif text-3xl tracking-tight text-foreground">Madiun Photography</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Studio fotografi di Madiun untuk pernikahan, pre-wedding, potret, keluarga, acara,
              dan kebutuhan korporat. Setiap sesi dimulai dari percakapan.
            </p>
            <Link
              href="/book"
              className="mt-6 inline-flex items-center gap-1.5 rounded-sm bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-colors hover:bg-foreground/85"
            >
              Booking sesi
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <nav aria-label="Tautan halaman" className="md:col-span-2">
            <h2 className="eyebrow">Jelajahi</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {navigation.map((route) => (
                <li key={route.href}>
                  <Link
                    href={route.href}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Jenis layanan" className="md:col-span-2">
            <h2 className="eyebrow">Layanan</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {serviceCategories.map((service) => (
                <li key={service.name}>
                  <Link
                    href="/services"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <h2 className="eyebrow">Kontak</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href={whatsappLink(whatsappSetting)}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp {formatDisplayPhone(whatsappSetting)}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  {site.email}
                </a>
              </li>
              <li className="text-muted-foreground">{site.location}</li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} Madiun Photography. Semua hak dilindungi.</p>
          <p>Studio fotografi di Madiun, Jawa Timur.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
