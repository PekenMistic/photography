# Madiun Photography — SEO Audit & Fix Log

Method: [claude-seo](https://github.com/AgriciDaniel/claude-seo) v3.0.1 deterministic page checks (`page_checks.py`) run against every public route, plus a manual source review. Date: 2026-12-26.

## What was fixed in this pass

| # | Finding (before) | Fix (after) |
|---|---|---|
| 1 | `lib/seo-config.ts` emitted fake LocalBusiness facts: phone `+62-123-456-7890`, street `Jl. Photography Street No. 123`, invented geo coordinates and opening hours, `/logo.jpg` that does not exist, English-only service names | `lib/schema.ts` builds `LocalBusiness` + `ProfessionalService` from facts actually on the site: WhatsApp number (from DB setting `contact_whatsapp`), `hello@madiunphotography.com`, Kota Madiun / Jawa Timur, area served, price range from the pricing page, real social links. No invented address, geo, hours, rating or review markup |
| 2 | `/sitemap.xml` returned 404 while `robots.txt` advertised it | `app/sitemap.ts` generates the sitemap (9 routes + every published blog post with its real `lastModified`). Static `public/robots.txt` removed and replaced by `app/robots.ts` |
| 3 | Portfolio, blog, services, FAQ, reviews, journal were all fetched client-side after hydration (home 269 words, portfolio 26, blog 41, services 137 in HTML) | New `lib/content.ts` server data layer; pages (`/`, `/services`, `/portfolio`, `/pricing`, `/blog`, `/blog/[slug]`, `/book`, `/contact`, `/reviews`) render DB content on the server and pass props to the interactive components. Home 558 words, services 496, pricing 393, book 341, contact 263 |
| 4 | Every public page fired 9 API requests, including `/api/bookings`, `/api/messages` and `/api/stats` | `DatabaseProvider` only prefetches on `/admin`; public pages make 0 `/api/*` requests |
| 5 | Titles 18–28 characters ("Madiun Photography", "Layanan \| Madiun Photography") | Unique 44–59 character titles with city + service, e.g. "Layanan Fotografi di Madiun \| Madiun Photography"; descriptions 127–152 characters |
| 6 | H1s had no location/service intent ("Setiap momen punya cahayanya sendiri.", "Kata klien", "Mari berkolaborasi.") | H1s carry city + service ("Setiap momen di Madiun punya cahayanya sendiri.", "Portofolio fotografi di Madiun", "Ulasan klien Madiun Photography", …) |
| 7 | Only one JSON-LD block (the fake LocalBusiness) | `WebSite`, `WebPage`/`CollectionPage`/`AboutPage`/`ContactPage` per route, `BreadcrumbList`, `ItemList` of `Service` on /services, `Blog` on /blog, `BlogPosting` + `article` Open Graph metadata on posts. FAQPage intentionally not added (Google retired FAQ rich results in May 2026). No `Review`/`AggregateRating` on the business (self-controlled reviews are ineligible for star results) |
| 8 | Every `<img>` from `fill` images had no width/height ("images-missing-dimensions" on 9 pages); first image lazy-loaded on /about, /blog, /portfolio, /services | `SmartImage` now always emits intrinsic dimensions; LCP images get `priority`. Source assets optimized: photo.jpg 5.8 MB → 363 KB, camera.jpg 2.6 MB → 181 KB, preweding 1.86 MB PNG → 260 KB JPG |
| 9 | `/og-image.jpg`, `/icon-192.png`, `/icon-512.png`, `/apple-touch-icon.png` were referenced but missing (404); manifest had `lang: en` and a purple theme colour | Real 1200×630 OG card, monogram icons, localized Indonesian manifest with brand colours |
| 10 | `/llms.txt` absent | Added `public/llms.txt` (curated page list + studio facts). Note: Google states llms.txt is not a ranking or citation lever; it is reported for completeness only |
| 11 | `/admin` was indexable | `app/admin/layout.tsx` sets `noindex, nofollow`; robots.ts disallows `/admin` and `/api/` |
| 12 | Thin text: services one-liners, no FAQ on site | Service descriptions expanded (qualitative only), 6 default FAQs written from existing pricing/process copy and shown while the DB `faqs` table is empty; FAQ sections added to /pricing, /book, /contact |

`robots.ts` explicitly allows the answer-engine crawlers `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User` and keeps the door open for training crawlers (`*` allow), with `/admin` and `/api/` disallowed. No `Crawl-delay` (ignored by Google).

## Remaining gaps — needs the owner (not fixable in code)

1. **The database is nearly empty.** 1 portfolio item ("Poto", category "Portrait"), 1 blog post ("Photography culture", excerpt "Summary post", author "Admin"), 0 services, 0 FAQs, 0 approved reviews. Because of that `/portfolio` (29 words), `/blog` (54), `/reviews` (107) and the single post (48) are still under the quality gates in the claude-seo pack (homepage 500, service 800, blog post 1,500 words). Every new portfolio item, post and review now appears in the server-rendered HTML and in the sitemap automatically.
2. **Blog URLs use UUIDs** (`/blog/11b80792-1d0c-455d-8965-0585fe081f6a`). Human-readable slugs would be better for search and for citations.
3. **Off-site local SEO**: Google Business Profile, Bing Places, Apple Maps, citations, and a steady review cadence are untouched. They are the largest remaining local-ranking levers.
4. **TO CONFIRM (facts that should be verified before relying on the markup):**
   - Three different Google verification tokens exist: meta `uXt5flb09gz…` (in `app/layout.tsx`), meta `LgY7cWTmvlye8z…` (in `lib/seo-config.ts`), and `google5efc6ac74915111a.html` (now served from `public/`). Keep only the ones tied to real Search Console properties.
   - Social profiles in `lib/seo-config.ts` (`instagram.com/madiunphotography`, `facebook.com/madiunphotography`, `twitter.com/madiunphoto`) are emitted in `sameAs`; confirm they are the real accounts.
   - `priceRange` ("Rp 800.000 - Rp 5.000.000") and the six service names come from the pricing page and `serviceCategories`; confirm they are current.
   - The `site_title` setting in the DB still reads "sidomampirra" (not used by the public site).

## Security finding (outside SEO scope, not changed)

The admin login compares against `NEXT_PUBLIC_ADMIN_USER` / `NEXT_PUBLIC_ADMIN_PASS` in the browser, and `/api/bookings`, `/api/messages`, `/api/stats`, and the write endpoints return data with no server-side authorization. Moving the site's reads to the server removed the automatic calls from public pages, but the endpoints themselves are still open. This should be replaced with a server-side session (e.g. Better Auth) and route protection before the site handles real client data.
