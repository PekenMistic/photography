"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { Menu, X } from "lucide-react"
import { ModeToggle } from "@/components/ModeToggle"
import BookingButton from "@/components/booking/BookingButton"
import { FloatingNav } from "@/components/ui/floating-navbar"
import { navigation, site } from "@/lib/site"
import { cn } from "@/lib/utils"

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

export default function SiteHeader() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  const navItems = navigation.map((route) => ({
    name: route.label,
    link: route.href,
    active: isActive(pathname, route.href),
  }))

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 30)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false)
    }
    document.addEventListener("keydown", onKeyDown)

    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener("keydown", onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [mobileOpen])

  return (
    <>
      {/* Ruang untuk header fixed agar konten tidak tertutup */}
      <div aria-hidden="true" className="h-16 lg:h-20" />

      {/* Bilah atas desktop — menyingkir saat pengunjung mulai menggulir */}
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 hidden border-b border-transparent transition-all duration-300 lg:block",
          scrolled
            ? "pointer-events-none -translate-y-full opacity-0"
            : "border-border/60 bg-background/70 backdrop-blur-xl",
        )}
      >
        <div className="container-page flex h-20 items-center justify-between gap-6">
          <Link href="/" className="group flex flex-col leading-none" aria-label={`${site.name} — beranda`}>
            <span className="font-serif text-2xl tracking-tight text-foreground">
              Madiun Photography
            </span>
            <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.24em] text-muted-foreground">
              Studio Fotografi · Madiun
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <nav aria-label="Navigasi cepat" className="hidden items-center gap-6 xl:flex">
              {navigation.slice(0, 4).map((route) => (
                <Link
                  key={route.href}
                  href={route.href}
                  aria-current={isActive(pathname, route.href) ? "page" : undefined}
                  className={cn(
                    "text-sm transition-colors",
                    isActive(pathname, route.href)
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {route.label}
                </Link>
              ))}
            </nav>
            <ModeToggle />
            <BookingButton label="Booking sesi" className="px-4 py-2.5" />
          </div>
        </div>
      </header>

      {/* Navigasi kapsul mengambang (desktop, muncul saat menggulir ke atas) */}
      <FloatingNav
        items={navItems}
        cta={
          <BookingButton
            label="Booking"
            className="px-4 py-2 text-[13px]"
            showIcon={false}
          />
        }
      />

      {/* Bilah atas ponsel — selalu terlihat */}
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-xl transition-all duration-200 lg:hidden",
          scrolled && "shadow-lg shadow-band/10",
        )}
      >
        <div
          className={cn(
            "container-page flex items-center justify-between gap-3 transition-all duration-200",
            scrolled ? "h-14" : "h-16",
          )}
        >
          <Link href="/" className="flex min-w-0 flex-col leading-none" aria-label={`${site.name} — beranda`}>
            <span className="truncate font-serif text-lg tracking-tight text-foreground sm:text-xl">
              Madiun Photography
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <ModeToggle />
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-foreground transition-colors hover:bg-secondary"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Menu seluler layar penuh */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[70] flex flex-col bg-background lg:hidden"
          >
            <div className="container-page flex h-16 items-center justify-between border-b border-border">
              <span className="font-serif text-xl tracking-tight text-foreground">Madiun Photography</span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-foreground transition-colors hover:bg-secondary"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Navigasi seluler" className="container-page flex-1 overflow-y-auto py-4">
              <ul>
                {navigation.map((route) => {
                  const active = isActive(pathname, route.href)
                  return (
                    <li key={route.href}>
                      <Link
                        href={route.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between border-b border-border py-4 font-serif text-3xl tracking-tight transition-colors",
                          active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {route.label}
                        {active && <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>

            <div className="container-page border-t border-border py-5">
              <BookingButton
                label="Booking sesi"
                className="w-full py-3.5 text-base"
                onBeforeOpen={() => setMobileOpen(false)}
              />
              <p className="mt-3 text-center text-xs text-muted-foreground">
                {site.location} · {site.email}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
