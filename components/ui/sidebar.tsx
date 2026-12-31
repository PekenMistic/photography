"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import Link from "next/link"
import { AnimatePresence, motion } from "framer-motion"
import { Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"

export interface SidebarLinkItem {
  label: string
  icon?: ReactNode
  href?: string
  onClick?: () => void
  active?: boolean
  badge?: string | number | null
}

interface SidebarContextValue {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  animate: boolean
}

const SidebarContext = createContext<SidebarContextValue | undefined>(undefined)

export function useSidebar() {
  const context = useContext(SidebarContext)
  if (!context) throw new Error("useSidebar must be used within a SidebarProvider")
  return context
}

export function SidebarProvider({
  children,
  open: openProp,
  setOpen: setOpenProp,
  animate = true,
}: {
  children: ReactNode
  open?: boolean
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>
  animate?: boolean
}) {
  const [openState, setOpenState] = useState(false)
  const open = openProp ?? openState
  const setOpen = setOpenProp ?? setOpenState

  return (
    <SidebarContext.Provider value={{ open, setOpen, animate }}>
      {children}
    </SidebarContext.Provider>
  )
}

export function Sidebar({
  children,
  open,
  setOpen,
  animate,
}: {
  children: ReactNode
  open?: boolean
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>
  animate?: boolean
}) {
  return (
    <SidebarProvider open={open} setOpen={setOpen} animate={animate}>
      {children}
    </SidebarProvider>
  )
}

/**
 * Merender navigasi yang sama di sidebar desktop (bisa menyempit) dan drawer
 * ponsel. Isi `children` adalah navigasi + footer sidebar.
 */
export function SidebarBody({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <>
      <DesktopSidebar>{children}</DesktopSidebar>
      <MobileSidebar>{children}</MobileSidebar>
    </>
  )
}

function DesktopSidebar({ children }: { children: ReactNode }) {
  const { open, animate } = useSidebar()
  return (
    <motion.aside
      initial={false}
      animate={{ width: animate ? (open ? 264 : 76) : 264 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="sticky top-16 hidden h-[calc(100dvh-4rem)] flex-shrink-0 flex-col overflow-hidden border-r border-border bg-card lg:flex"
    >
      <div className="flex h-full flex-col overflow-y-auto">{children}</div>
    </motion.aside>
  )
}

function MobileSidebar({ children }: { children: ReactNode }) {
  const { open, setOpen } = useSidebar()

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [open, setOpen])

  return (
    <>
      <div className="flex h-14 items-center border-b border-border bg-card px-4 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Buka menu admin"
          aria-expanded={open}
          aria-controls="admin-mobile-sidebar"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-foreground transition-colors hover:bg-secondary"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[70] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-band/80 backdrop-blur-sm"
            />
            <motion.div
              id="admin-mobile-sidebar"
              role="dialog"
              aria-modal="true"
              aria-label="Menu admin"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="absolute inset-y-0 left-0 flex w-[min(18rem,88vw)] flex-col overflow-y-auto border-r border-border bg-card p-4"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="font-serif text-lg tracking-tight text-foreground">Panel Admin</span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Tutup menu admin"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-secondary"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="flex flex-1 flex-col">{children}</div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}

export function SidebarLink({
  link,
  className,
}: {
  link: SidebarLinkItem
  className?: string
}) {
  const { open } = useSidebar()
  const compact = !open

  const content = (
    <>
      <span
        className={cn(
          "flex h-5 w-5 flex-shrink-0 items-center justify-center",
          link.active ? "text-accent" : "text-muted-foreground",
        )}
      >
        {link.icon}
      </span>
      <span
        className={cn(
          "flex-1 truncate text-sm transition-opacity",
          compact && "pointer-events-none opacity-0",
        )}
      >
        {link.label}
      </span>
      {link.badge != null && link.badge !== "" && (
        <span
          className={cn(
            "rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums transition-opacity",
            link.active ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground",
            compact && "opacity-0",
          )}
        >
          {link.badge}
        </span>
      )}
    </>
  )

  const classes = cn(
    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    link.active
      ? "bg-secondary text-foreground"
      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
    compact && "justify-center px-2",
    className,
  )

  if (link.href) {
    return (
      <Link href={link.href} aria-current={link.active ? "page" : undefined} title={compact ? link.label : undefined} className={classes}>
        {content}
      </Link>
    )
  }

  return (
    <button
      type="button"
      onClick={link.onClick}
      aria-current={link.active ? "page" : undefined}
      title={compact ? link.label : undefined}
      className={classes}
    >
      {content}
    </button>
  )
}
