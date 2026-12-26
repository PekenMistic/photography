import type { Metadata } from "next"

export const siteConfig = {
  name: "Madiun Photography",
  url: "https://madiunphotography.com",
  locale: "id_ID",
  language: "id-ID",
  defaultTitle: "Studio Fotografi Profesional di Madiun | Madiun Photography",
  description:
    "Madiun Photography adalah studio fotografi di Kota Madiun untuk pernikahan, pre-wedding, potret, keluarga, acara, dan korporat di Madiun dan sekitarnya.",
  ogImage: {
    path: "/og-image.jpg",
    width: 1200,
    height: 630,
    alt: "Madiun Photography — studio fotografi di Kota Madiun",
  },
  links: {
    instagram: "https://instagram.com/madiunphotography",
    facebook: "https://facebook.com/madiunphotography",
    twitter: "https://twitter.com/madiunphoto",
  },
} as const

/** URL absolut untuk sebuah path internal ("/" atau "/services"). */
export function pageUrl(path = "/") {
  if (/^https?:\/\//.test(path)) return path
  return path === "/" ? `${siteConfig.url}/` : `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`
}

export function ogImageUrl(image?: string) {
  return image ? pageUrl(image) : pageUrl(siteConfig.ogImage.path)
}

interface SeoOptions {
  /** Judul lengkap halaman. Disusun manual agar panjangnya 30–60 karakter. */
  title?: string
  description?: string
  path?: string
  image?: string
  type?: "website" | "article"
  noIndex?: boolean
  publishedTime?: string
  modifiedTime?: string
  authors?: string[]
}

export function generateMetadata({
  title,
  description,
  path = "/",
  image,
  type = "website",
  noIndex = false,
  publishedTime,
  modifiedTime,
  authors,
}: SeoOptions = {}): Metadata {
  const metaTitle = title || siteConfig.defaultTitle
  const metaDescription = description || siteConfig.description
  const canonical = pageUrl(path)
  const imageUrl = ogImageUrl(image)

  return {
    metadataBase: new URL(siteConfig.url),
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical,
    },
    openGraph: {
      type,
      locale: siteConfig.locale,
      url: canonical,
      title: metaTitle,
      description: metaDescription,
      siteName: siteConfig.name,
      images: [
        {
          url: imageUrl,
          ...(image
            ? {}
            : { width: siteConfig.ogImage.width, height: siteConfig.ogImage.height }),
          alt: image ? metaTitle : siteConfig.ogImage.alt,
        },
      ],
      ...(type === "article"
        ? {
            publishedTime,
            modifiedTime,
            authors,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: metaDescription,
      images: [imageUrl],
      creator: "@madiunphoto",
    },
    robots: {
      index: !noIndex,
      follow: !noIndex,
      googleBot: {
        index: !noIndex,
        follow: !noIndex,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    verification: {
      google: "LgY7cWTmvlye8z_klg3U0FFrEpuVpDOVEOxkLFRdky4",
    },
  }
}
