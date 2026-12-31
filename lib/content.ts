import { cache } from "react"
import { and, asc, desc, eq } from "drizzle-orm"
import { db } from "@/lib/database/config"
import { blogPosts, faqs, portfolioItems, reviews, services, settings } from "@/lib/database/schema"

export interface PortfolioItemData {
  id: string
  title: string
  description: string | null
  category: string
  imageUrl: string
  featured: boolean
}

export interface BlogPostData {
  id: string
  title: string
  excerpt: string | null
  content: string
  author: string
  date: string
  readTime: string | null
  category: string | null
  tags: string[] | null
  image: string | null
  featured: boolean
  published: boolean
  createdAt: Date | null
  updatedAt: Date | null
}

export interface ReviewData {
  id: string
  clientName: string
  rating: number | null
  title: string | null
  content: string
  serviceType: string | null
  createdAt: Date | null
}

export interface FaqData {
  id: string
  question: string
  answer: string
  order: number
  active: boolean
}

export interface ServiceData {
  id: string
  name: string
  description: string | null
  priceFrom: string | null
  duration: string | null
  features: string[] | null
  category: string | null
  imageUrl: string | null
  popular: boolean
  active: boolean
}

async function quietly<T>(load: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await load()
  } catch (error) {
    console.error("[content] query failed:", error)
    return fallback
  }
}

export const getPortfolioItems = cache(async (): Promise<PortfolioItemData[]> =>
  quietly(async () => {
    const rows = await db
      .select({
        id: portfolioItems.id,
        title: portfolioItems.title,
        description: portfolioItems.description,
        category: portfolioItems.category,
        imageUrl: portfolioItems.imageUrl,
        featured: portfolioItems.featured,
      })
      .from(portfolioItems)
      .orderBy(desc(portfolioItems.featured), desc(portfolioItems.createdAt))
    return rows.map((row) => ({ ...row, featured: Boolean(row.featured) }))
  }, []),
)

export const getPublishedPosts = cache(async (): Promise<BlogPostData[]> =>
  quietly(async () => {
    const rows = await db
      .select({
        id: blogPosts.id,
        title: blogPosts.title,
        excerpt: blogPosts.excerpt,
        content: blogPosts.content,
        author: blogPosts.author,
        date: blogPosts.date,
        readTime: blogPosts.readTime,
        category: blogPosts.category,
        tags: blogPosts.tags,
        image: blogPosts.image,
        featured: blogPosts.featured,
        published: blogPosts.published,
        createdAt: blogPosts.createdAt,
        updatedAt: blogPosts.updatedAt,
      })
      .from(blogPosts)
      .where(eq(blogPosts.published, true))
      .orderBy(desc(blogPosts.date), desc(blogPosts.createdAt))
    return rows.map((row) => ({
      ...row,
      featured: Boolean(row.featured),
      published: Boolean(row.published),
    }))
  }, []),
)

export const getActiveServices = cache(async (): Promise<ServiceData[]> =>
  quietly(async () => {
    const rows = await db
      .select({
        id: services.id,
        name: services.name,
        description: services.description,
        priceFrom: services.priceFrom,
        duration: services.duration,
        features: services.features,
        category: services.category,
        imageUrl: services.imageUrl,
        popular: services.popular,
        active: services.active,
      })
      .from(services)
      .where(eq(services.active, true))
      .orderBy(desc(services.popular), asc(services.createdAt))
    return rows.map((row) => ({ ...row, popular: Boolean(row.popular), active: Boolean(row.active) }))
  }, []),
)

export const getActiveFaqs = cache(async (): Promise<FaqData[]> =>
  quietly(async () => {
    const rows = await db
      .select({
        id: faqs.id,
        question: faqs.question,
        answer: faqs.answer,
        order: faqs.order,
        active: faqs.active,
      })
      .from(faqs)
      .where(eq(faqs.active, true))
      .orderBy(asc(faqs.order))
    return rows.map((row) => ({ ...row, order: row.order ?? 0, active: Boolean(row.active) }))
  }, []),
)

export const getApprovedReviews = cache(async (): Promise<ReviewData[]> =>
  quietly(async () => {
    return await db
      .select({
        id: reviews.id,
        clientName: reviews.clientName,
        rating: reviews.rating,
        title: reviews.title,
        content: reviews.content,
        serviceType: reviews.serviceType,
        createdAt: reviews.createdAt,
      })
      .from(reviews)
      .where(eq(reviews.approved, true))
      .orderBy(desc(reviews.createdAt))
  }, []),
)

/** Nomor WhatsApp yang tersimpan di pengaturan admin, atau undefined bila belum diatur. */
export const getWhatsAppNumber = cache(async (): Promise<string | undefined> =>
  quietly(async () => {
    const [row] = await db
      .select({ value: settings.value })
      .from(settings)
      .where(and(eq(settings.key, "contact_whatsapp")))
      .limit(1)
    return row?.value || undefined
  }, undefined),
)
