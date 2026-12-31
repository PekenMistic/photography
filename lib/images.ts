/**
 * URL Wikimedia Commons beresolusi penuh bisa berbobot belasan megabyte.
 * Komponen yang memakai <img> biasa (marquee, kartu fokus, testimoni) sebaiknya
 * memakai versi thumbnail agar halaman tetap ringan.
 */
export function thumbnailUrl(src: string | null | undefined, width = 900): string {
  if (!src) return "/images/photo.jpg"
  try {
    const url = new URL(src)
    const isWikimedia = url.hostname === "upload.wikimedia.org"
    if (!isWikimedia || url.pathname.includes("/thumb/") || !url.pathname.startsWith("/wikipedia/commons/")) {
      return src
    }

    const parts = url.pathname.split("/").filter(Boolean)
    // wikipedia/commons/<hash1>/<hash2>/<filename>
    const filename = parts[parts.length - 1]
    const hash1 = parts[2]
    const hash2 = parts[3]
    if (!filename || !hash1 || !hash2) return src

    const bucket = width >= 1200 ? `${width}px` : `${width}px`
    url.pathname = `/wikipedia/commons/thumb/${hash1}/${hash2}/${filename}/${bucket}-${filename}`
    return url.toString()
  } catch {
    return src
  }
}

export const FALLBACK_IMAGE = "/images/photo.jpg"

export function imageOrFallback(src: string | null | undefined): string {
  return src && src.trim().length > 0 ? src : FALLBACK_IMAGE
}
