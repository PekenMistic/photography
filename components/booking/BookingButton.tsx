"use client"

import { ArrowUpRight, CalendarDays } from "lucide-react"
import { useBooking, type BookingPreset } from "@/components/booking/BookingProvider"
import { cn } from "@/lib/utils"

/**
 * Tombol pemicu dialog booking. Memakai `useBooking()` sehingga bisa
 * diletakkan di mana pun di bawah BookingProvider (header, hero, layanan, CTA).
 */
export default function BookingButton({
  label = "Booking",
  preset,
  variant = "accent",
  showIcon = true,
  className,
  onBeforeOpen,
}: {
  label?: string
  preset?: BookingPreset
  variant?: "accent" | "primary" | "outline" | "ghost"
  showIcon?: boolean
  className?: string
  onBeforeOpen?: () => void
}) {
  const { openBooking } = useBooking()

  const variantClass = {
    accent: "btn-accent",
    primary: "btn-primary",
    outline: "btn-outline",
    ghost:
      "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary",
  }[variant]

  return (
    <button
      type="button"
      onClick={() => {
        onBeforeOpen?.()
        openBooking(preset)
      }}
      className={cn(variantClass, className)}
    >
      {showIcon && variant === "accent" && <CalendarDays className="h-4 w-4" aria-hidden="true" />}
      {label}
      {showIcon && variant !== "accent" && <ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
    </button>
  )
}
