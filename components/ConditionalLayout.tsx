"use client"

import { usePathname } from "next/navigation"
import SiteHeader from "@/components/site/SiteHeader"
import Footer from "@/components/Footer"
import { BookingProvider } from "@/components/booking/BookingProvider"
import type { ServiceData } from "@/lib/content"

export default function ConditionalLayout({
  children,
  whatsapp,
  services = [],
  turnstileSiteKey,
}: {
  children: React.ReactNode
  whatsapp?: string
  services?: ServiceData[]
  turnstileSiteKey?: string
}) {
  const pathname = usePathname()
  const isAdminRoute = pathname?.startsWith("/admin")

  if (isAdminRoute) {
    // Admin pages: no Navbar or Footer — admin has its own header
    return <>{children}</>
  }

  return (
    <BookingProvider whatsapp={whatsapp} services={services} turnstileSiteKey={turnstileSiteKey}>
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-accent-foreground"
      >
        Lewati ke konten
      </a>
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main id="konten" className="flex-grow">
          {children}
        </main>
        <Footer whatsapp={whatsapp} />
      </div>
    </BookingProvider>
  )
}
