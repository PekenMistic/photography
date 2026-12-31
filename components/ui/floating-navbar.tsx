"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion"
import { cn } from "@/lib/utils"

export interface FloatingNavItem {
  name: string
  link: string
  active?: boolean
}

/**
 * Bilah navigasi kapsul yang muncul saat pengunjung menggulir ke atas.
 * Dirender hanya ketika terlihat agar tautan di dalamnya tidak bisa difokus
 * keyboard saat tersembunyi.
 */
export function FloatingNav({
  items,
  cta,
  className,
}: {
  items: FloatingNavItem[]
  cta?: ReactNode
  className?: string
}) {
  const { scrollY } = useScroll()
  const [visible, setVisible] = useState(false)
  const [lastY, setLastY] = useState(0)

  useMotionValueEvent(scrollY, "change", (current) => {
    const diff = current - lastY
    if (Math.abs(diff) < 4) return

    if (current < 160) {
      setVisible(false)
    } else if (diff < 0) {
      setVisible(true)
    } else {
      setVisible(false)
    }
    setLastY(current)
  })

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          aria-label="Navigasi utama"
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className={cn(
            "pointer-events-none fixed inset-x-0 top-5 z-50 hidden justify-center px-4 lg:flex",
            className,
          )}
        >
          <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-border/80 bg-background/80 p-1.5 pl-2 shadow-2xl shadow-band/30 backdrop-blur-xl">
            <ul className="flex items-center gap-0.5">
              {items.map((item) => (
                <li key={item.link}>
                  <Link
                    href={item.link}
                    aria-current={item.active ? "page" : undefined}
                    className={cn(
                      "relative flex items-center rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors",
                      item.active
                        ? "bg-secondary text-foreground"
                        : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
                    )}
                  >
                    {item.name}
                    {item.active && (
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent"
                      />
                    )}
                  </Link>
                </li>
              ))}
            </ul>

            {cta && (
              <>
                <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
                {cta}
              </>
            )}
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}
