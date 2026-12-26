import { formatWhatsAppNumber, serviceCategories, site } from "@/lib/site"
import { ogImageUrl, pageUrl, siteConfig } from "@/lib/seo-config"

export const STUDIO_ID = `${siteConfig.url}/#studio`
export const WEBSITE_ID = `${siteConfig.url}/#website`

const studioAreaServed = [
  { "@type": "City", name: "Madiun" },
  { "@type": "AdministrativeArea", name: "Jawa Timur" },
]

/**
 * Entitas bisnis utama. Sengaja hanya memuat fakta yang benar-benar ada di situs:
 * tanpa alamat jalan, koordinat, jam buka, atau rating yang belum pernah dikonfirmasi.
 */
export const studioSchema = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "ProfessionalService"],
  "@id": STUDIO_ID,
  name: site.name,
  url: pageUrl("/"),
  description: siteConfig.description,
  image: ogImageUrl(),
  logo: {
    "@type": "ImageObject",
    url: pageUrl("/icon-512.png"),
    width: 512,
    height: 512,
  },
  email: site.email,
  telephone: `+${formatWhatsAppNumber(site.whatsappFallback)}`,
  priceRange: "Rp 800.000 - Rp 5.000.000",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Kota Madiun",
    addressRegion: "Jawa Timur",
    addressCountry: "ID",
  },
  areaServed: studioAreaServed,
  sameAs: [siteConfig.links.instagram, siteConfig.links.facebook, siteConfig.links.twitter],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Jenis sesi fotografi",
    itemListElement: serviceCategories.map((service) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: service.name,
        description: service.description,
        provider: { "@id": STUDIO_ID },
        areaServed: studioAreaServed,
      },
    })),
  },
}

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: pageUrl("/"),
  name: siteConfig.name,
  description: siteConfig.description,
  inLanguage: siteConfig.language,
  publisher: { "@id": STUDIO_ID },
}

export function webPageSchema({
  path,
  name,
  description,
  type = "WebPage",
}: {
  path: string
  name: string
  description: string
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage"
}) {
  const url = pageUrl(path)
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: siteConfig.language,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": STUDIO_ID },
    publisher: { "@id": STUDIO_ID },
  }
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: pageUrl(item.path),
    })),
  }
}

export function serviceListSchema(items: { name: string; description: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Layanan fotografi Madiun Photography",
    itemListElement: items.map((service, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Service",
        name: service.name,
        description: service.description,
        provider: { "@id": STUDIO_ID },
        areaServed: studioAreaServed,
      },
    })),
  }
}

interface BlogPostLike {
  id: string
  title: string
  excerpt?: string | null
  image?: string | null
  author?: string | null
  date?: string | null
  category?: string | null
  tags?: string[] | null
  createdAt?: Date | string | null
  updatedAt?: Date | string | null
}

function isoDate(value?: Date | string | null) {
  if (!value) return undefined
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

function postAuthor(author?: string | null) {
  const name = author?.trim()
  if (!name || /^admin$/i.test(name)) {
    return { "@type": "Organization", "@id": STUDIO_ID, name: studioSchema.name }
  }
  return { "@type": "Person", name }
}

export function blogPostingSchema(post: BlogPostLike) {
  const url = pageUrl(`/blog/${post.id}`)
  const datePublished = isoDate(post.date) || isoDate(post.createdAt)
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    headline: post.title,
    description: post.excerpt || siteConfig.description,
    image: ogImageUrl(post.image || undefined),
    datePublished,
    dateModified: isoDate(post.updatedAt) || datePublished,
    inLanguage: siteConfig.language,
    author: postAuthor(post.author),
    publisher: { "@id": STUDIO_ID },
    ...(post.category ? { articleSection: post.category } : {}),
    ...(post.tags && post.tags.length > 0 ? { keywords: post.tags.join(", ") } : {}),
  }
}

export function blogListSchema(posts: BlogPostLike[]) {
  const url = pageUrl("/blog")
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${url}#blog`,
    url,
    name: "Jurnal Madiun Photography",
    description:
      "Catatan dari studio Madiun Photography: proses, tips, dan cerita di balik sesi pemotretan.",
    inLanguage: siteConfig.language,
    publisher: { "@id": STUDIO_ID },
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
    headline: post.title.trim(),
      url: pageUrl(`/blog/${post.id}`),
      datePublished: isoDate(post.date) || isoDate(post.createdAt),
    })),
  }
}
