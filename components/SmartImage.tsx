import Image from "next/image"
import { ImageOff } from "lucide-react"
import { cn } from "@/lib/utils"

// Host yang terdaftar di next.config.mjs dan boleh dioptimalkan oleh next/image.
const OPTIMIZABLE_HOSTS = new Set([
  "images.unsplash.com",
  "via.placeholder.com",
  "upload.wikimedia.org",
  "madiunphotography.com",
  "localhost",
])

function isOptimizable(src: string) {
  if (src.startsWith("/")) return true
  try {
    return OPTIMIZABLE_HOSTS.has(new URL(src).hostname)
  } catch {
    return false
  }
}

interface SmartImageProps {
  src?: string | null
  alt: string
  className?: string
  fill?: boolean
  width?: number
  height?: number
  sizes?: string
  priority?: boolean
}

// Gambar "fill" tetap butuh rasio intrinsik agar browser bisa memesan ruang sebelum
// gambar selesai dimuat (mencegah layout shift). Pemanggil dapat menimpanya sesuai
// rasio kontainer yang dipakai.
const FALLBACK_WIDTH = 1200
const FALLBACK_HEIGHT = 1500

/**
 * next/image melempar error bila host gambar belum terdaftar di next.config.
 * Karena URL gambar berasal dari panel admin, gambar dari host lain dirender
 * sebagai <img> biasa agar halaman tidak ikut gagal.
 */
export default function SmartImage({
  src,
  alt,
  className,
  fill,
  width,
  height,
  sizes,
  priority,
}: SmartImageProps) {
  const usable = src && !src.includes("placeholder")
  const resolvedWidth = width ?? (fill ? FALLBACK_WIDTH : undefined)
  const resolvedHeight = height ?? (fill ? FALLBACK_HEIGHT : undefined)

  if (!usable) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex items-center justify-center bg-muted text-muted-foreground",
          fill && "absolute inset-0",
          className,
        )}
      >
        <ImageOff className="h-6 w-6" aria-hidden="true" />
      </div>
    )
  }

  if (isOptimizable(src)) {
    return (
      <Image
        src={src}
        alt={alt}
        width={resolvedWidth ?? 0}
        height={resolvedHeight ?? 0}
        sizes={sizes}
        priority={priority}
        className={cn(fill && "absolute inset-0 h-full w-full", className)}
      />
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- host belum terdaftar di next.config, next/image akan melempar error
    <img
      src={src}
      alt={alt}
      width={resolvedWidth}
      height={resolvedHeight}
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={cn(fill && "absolute inset-0 h-full w-full object-cover", className)}
    />
  )
}
