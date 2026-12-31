"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  BookOpen,
  Calendar,
  Camera,
  ExternalLink,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  PanelLeft,
  Settings,
  Sparkles,
  Star,
  Users,
} from "lucide-react"
import PortfolioManager from "@/components/admin/PortfolioManager"
import BookingManager from "@/components/admin/BookingManager"
import MessageManager from "@/components/admin/MessageManager"
import ReviewManager from "@/components/admin/ReviewManager"
import SettingsManager from "@/components/admin/SettingsManager"
import BlogManager from "@/components/admin/BlogManager"
import FAQManager from "@/components/admin/FAQManager"
import ServicesManager from "@/components/admin/ServicesManager"
import { Sidebar, SidebarBody, SidebarLink, useSidebar } from "@/components/ui/sidebar"
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid"
import { useDatabase } from "@/lib/database-context"
import { formatDate, formatPrice } from "@/lib/site"

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: "Ringkasan", value: "overview" },
  { icon: Camera, label: "Portofolio", value: "portfolio" },
  { icon: Sparkles, label: "Layanan", value: "services" },
  { icon: Calendar, label: "Booking", value: "bookings" },
  { icon: MessageSquare, label: "Pesan", value: "messages" },
  { icon: Users, label: "Ulasan", value: "reviews" },
  { icon: BookOpen, label: "Jurnal", value: "blog" },
  { icon: HelpCircle, label: "FAQ", value: "faq" },
  { icon: Settings, label: "Pengaturan", value: "settings" },
] as const

type SectionValue = (typeof NAV_ITEMS)[number]["value"]

const PAGE_META: Record<SectionValue, { title: string; subtitle: string }> = {
  overview: { title: "Ringkasan", subtitle: "Gambaran singkat aktivitas studio." },
  portfolio: { title: "Portofolio", subtitle: "Kelola galeri foto yang tampil di situs." },
  services: { title: "Layanan", subtitle: "Atur paket, harga, dan fitur tiap sesi." },
  bookings: { title: "Booking", subtitle: "Lihat dan kelola permintaan jadwal klien." },
  messages: { title: "Pesan", subtitle: "Baca dan tanggapi pesan dari halaman kontak." },
  reviews: { title: "Ulasan", subtitle: "Tinjau dan setujui ulasan klien." },
  blog: { title: "Jurnal", subtitle: "Tulis dan terbitkan artikel studio." },
  faq: { title: "FAQ", subtitle: "Kelola pertanyaan umum yang tampil di situs." },
  settings: { title: "Pengaturan", subtitle: "Nomor WhatsApp dan preferensi situs." },
}

function AdminNav({
  activeSection,
  setActiveSection,
}: {
  activeSection: SectionValue
  setActiveSection: (value: SectionValue) => void
}) {
  const { setOpen, open } = useSidebar()
  const { stats, portfolioItems, services, reviews } = useDatabase()

  const badgeFor = (value: SectionValue) => {
    if (value === "portfolio") return portfolioItems.length || null
    if (value === "services") return services.length || null
    if (value === "bookings") return stats?.pendingBookings || null
    if (value === "messages") return stats?.unreadMessages || null
    if (value === "reviews") return reviews.filter((review) => !review.approved).length || null
    return null
  }

  return (
    <>
      <nav aria-label="Navigasi panel admin" className="flex flex-1 flex-col gap-1 p-3">
        {NAV_ITEMS.map((item) => (
          <SidebarLink
            key={item.value}
            link={{
              label: item.label,
              icon: <item.icon className="h-[18px] w-[18px]" aria-hidden="true" />,
              active: activeSection === item.value,
              badge: badgeFor(item.value),
              onClick: () => {
                setActiveSection(item.value)
                if (window.matchMedia("(max-width: 1023px)").matches) setOpen(false)
              },
            }}
          />
        ))}
      </nav>

      {open && (
        <div className="border-t border-border p-3">
          <div className="flex flex-col gap-2 rounded-xl bg-muted/60 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">Booking pending</span>
              <span className="text-xs font-semibold tabular-nums text-foreground">
                {stats?.pendingBookings ?? 0}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">Pesan belum dibaca</span>
              <span className="text-xs font-semibold tabular-nums text-foreground">
                {stats?.unreadMessages ?? 0}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function Overview({ onNavigate }: { onNavigate: (value: SectionValue) => void }) {
  const { stats, bookings, messages, reviews, services, portfolioItems, error } = useDatabase()

  const recentBookings = useMemo(
    () =>
      [...bookings]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 3),
    [bookings],
  )
  const recentMessages = useMemo(
    () =>
      [...messages]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 3),
    [messages],
  )

  const pendingReviews = reviews.filter((review) => !review.approved).length
  const activeServices = services.filter((service) => service.active).length

  return (
    <div className="flex flex-col gap-5">
      {error && (
        <div role="alert" className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-foreground">
          <p className="font-medium">Data belum bisa dimuat</p>
          <p className="mt-1 text-muted-foreground">{error}</p>
        </div>
      )}

      <BentoGrid className="md:auto-rows-[minmax(9.5rem,auto)]">
        <BentoGridItem
          className="md:col-span-2"
          icon={<Calendar className="h-4 w-4" aria-hidden="true" />}
          title={
            <span className="font-serif text-3xl tracking-tight">
              {stats?.totalBookings ?? 0}
              <span className="ml-2 font-sans text-sm font-normal text-muted-foreground">total booking</span>
            </span>
          }
          description={
            <span>
              {stats?.pendingBookings ?? 0} menunggu konfirmasi · pendapatan tercatat{" "}
              {formatPrice(stats?.totalRevenue ?? 0) ?? "Rp 0"}
            </span>
          }
          action={
            <button
              type="button"
              onClick={() => onNavigate("bookings")}
              className="text-sm font-medium text-accent underline-offset-4 hover:underline"
            >
              Buka booking
            </button>
          }
        />

        <BentoGridItem
          icon={<MessageSquare className="h-4 w-4" aria-hidden="true" />}
          title={`${stats?.unreadMessages ?? 0} pesan belum dibaca`}
          description={`dari ${stats?.totalMessages ?? messages.length} pesan masuk`}
          action={
            <button
              type="button"
              onClick={() => onNavigate("messages")}
              className="text-sm font-medium text-accent underline-offset-4 hover:underline"
            >
              Baca pesan
            </button>
          }
        />

        <BentoGridItem
          icon={<Star className="h-4 w-4" aria-hidden="true" />}
          title={
            stats?.averageRating
              ? `${stats.averageRating.toFixed(1)} / 5`
              : "Belum ada penilaian"
          }
          description={
            pendingReviews > 0
              ? `${pendingReviews} ulasan menunggu ditinjau`
              : `${stats?.totalReviews ?? reviews.length} ulasan tersimpan`
          }
          action={
            <button
              type="button"
              onClick={() => onNavigate("reviews")}
              className="text-sm font-medium text-accent underline-offset-4 hover:underline"
            >
              Tinjau ulasan
            </button>
          }
        />

        <BentoGridItem
          icon={<Camera className="h-4 w-4" aria-hidden="true" />}
          title={`${portfolioItems.length} karya portofolio`}
          description={`${portfolioItems.filter((item) => item.featured).length} ditandai unggulan`}
          action={
            <button
              type="button"
              onClick={() => onNavigate("portfolio")}
              className="text-sm font-medium text-accent underline-offset-4 hover:underline"
            >
              Kelola portofolio
            </button>
          }
        />

        <BentoGridItem
          icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
          title={`${activeServices} layanan aktif`}
          description={
            services.length === 0
              ? "Tambahkan layanan agar harga tampil di situs"
              : `dari ${services.length} layanan tersimpan`
          }
          action={
            <button
              type="button"
              onClick={() => onNavigate("services")}
              className="text-sm font-medium text-accent underline-offset-4 hover:underline"
            >
              Atur layanan
            </button>
          }
        />

        <BentoGridItem
          className="md:col-span-2"
          title="Booking terbaru"
          description={
            recentBookings.length === 0 ? (
              "Belum ada booking masuk."
            ) : (
              <ul className="mt-1 flex flex-col gap-2.5">
                {recentBookings.map((booking) => (
                  <li key={booking.id} className="flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate text-foreground">
                      {booking.clientName}
                      <span className="text-muted-foreground"> · {booking.eventType}</span>
                    </span>
                    <span className="flex-shrink-0 text-xs text-muted-foreground">
                      {formatDate(booking.eventDate)} · {booking.status}
                    </span>
                  </li>
                ))}
              </ul>
            )
          }
          action={
            <button
              type="button"
              onClick={() => onNavigate("bookings")}
              className="text-sm font-medium text-accent underline-offset-4 hover:underline"
            >
              Semua booking
            </button>
          }
        />

        <BentoGridItem
          title="Pesan terbaru"
          description={
            recentMessages.length === 0 ? (
              "Kotak masuk masih kosong."
            ) : (
              <ul className="mt-1 flex flex-col gap-2.5">
                {recentMessages.map((message) => (
                  <li key={message.id} className="min-w-0">
                    <p className="truncate text-sm text-foreground">{message.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{message.subject || message.message}</p>
                  </li>
                ))}
              </ul>
            )
          }
        />
      </BentoGrid>
    </div>
  )
}

export default function AdminDashboard() {
  const router = useRouter()
  const [activeSection, setActiveSection] = useState<SectionValue>("overview")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  // Panel admin sengaja datar dan terang-gelap mengikuti token; tidak ada efek 3D.
  useEffect(() => {
    const stored = window.sessionStorage.getItem("mp_admin_section")
    if (stored && NAV_ITEMS.some((item) => item.value === stored)) {
      setActiveSection(stored as SectionValue)
    }
  }, [])

  useEffect(() => {
    window.sessionStorage.setItem("mp_admin_section", activeSection)
  }, [activeSection])

  const handleSignOut = async () => {
    if (signingOut) return
    setSigningOut(true)
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" })
    } finally {
      router.replace("/admin/login")
      router.refresh()
    }
  }

  const meta = PAGE_META[activeSection]

  return (
    <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} animate>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <header className="sticky top-0 z-50 flex h-16 items-center gap-4 border-b border-border bg-card px-4 lg:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <span className="font-serif text-xl leading-none tracking-tight text-foreground">
              MP<span className="text-accent">.</span>
            </span>
            <span className="hidden flex-col leading-tight sm:flex">
              <span className="text-sm font-medium text-foreground">Panel Admin</span>
              <span className="text-[11px] text-muted-foreground">Madiun Photography</span>
            </span>
          </Link>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen((value) => !value)}
              aria-label={sidebarOpen ? "Lipat sidebar" : "Lebarkan sidebar"}
              aria-expanded={sidebarOpen}
              className="hidden h-10 w-10 items-center justify-center rounded-xl border border-border text-foreground transition-colors hover:bg-secondary lg:inline-flex"
            >
              <PanelLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:inline-flex"
            >
              Lihat situs
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{signingOut ? "Keluar…" : "Keluar"}</span>
            </button>
          </div>
        </header>

        <div className="flex flex-1">
          <SidebarBody>
            <AdminNav activeSection={activeSection} setActiveSection={setActiveSection} />
          </SidebarBody>

          <main className="min-w-0 flex-1 p-4 lg:p-6">
            <div className="mb-6">
              <h1 className="font-serif text-3xl tracking-tight text-foreground">{meta.title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{meta.subtitle}</p>
            </div>

            {activeSection === "overview" && <Overview onNavigate={setActiveSection} />}
            {activeSection === "portfolio" && <PortfolioManager />}
            {activeSection === "services" && <ServicesManager />}
            {activeSection === "bookings" && <BookingManager />}
            {activeSection === "messages" && <MessageManager />}
            {activeSection === "reviews" && <ReviewManager />}
            {activeSection === "blog" && <BlogManager />}
            {activeSection === "faq" && <FAQManager />}
            {activeSection === "settings" && <SettingsManager />}
          </main>
        </div>
      </div>
    </Sidebar>
  )
}
