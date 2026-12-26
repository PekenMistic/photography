import type { MetadataRoute } from "next"
import { siteConfig } from "@/lib/seo-config"

// Crawler pencarian dan penjawab (answer engine) yang boleh membaca halaman publik.
// Crawler khusus pelatihan model (GPTBot, ClaudeBot, CCBot, dll.) mengikuti aturan "*".
const ANSWER_SEARCH_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
]

const DISALLOW = ["/admin", "/api/"]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: DISALLOW },
      ...ANSWER_SEARCH_BOTS.map((userAgent) => ({ userAgent, allow: "/", disallow: DISALLOW })),
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  }
}
