import { NextResponse } from "next/server"

/** Hidden input that real visitors never see or fill. */
export const HONEYPOT_FIELD = "website"

/** Client-measured time between form load and submit, in milliseconds. */
export const FORM_ELAPSED_FIELD = "formElapsedMs"

export const MIN_FILL_TIME_MS = 3_000
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000

/** Durable per-email throttle backed by the database (works across serverless instances). */
export const EMAIL_THROTTLE = {
  windowMs: 10 * 60 * 1000,
  maxPerWindow: 3,
}

type RateBucket = { count: number; resetAt: number }

const store = globalThis as typeof globalThis & {
  __publicFormRateBuckets?: Map<string, RateBucket>
}
const buckets = (store.__publicFormRateBuckets ??= new Map<string, RateBucket>())

function consumeRateLimit(key: string, limit: number) {
  const now = Date.now()

  if (buckets.size > 5000) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(bucketKey)
    }
  }

  const existing = buckets.get(key)
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return { allowed: true, retryAfterSeconds: 0 }
  }

  existing.count += 1
  if (existing.count > limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    }
  }

  return { allowed: true, retryAfterSeconds: 0 }
}

export function getClientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")
  const first = forwarded?.split(",")[0]?.trim()
  if (first) return first
  return request.headers.get("x-real-ip")?.trim() || "unknown"
}

export const tooManySubmissions = (error: string, retryAfterSeconds = 600) =>
  NextResponse.json(
    { success: false, error },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
  )

export type SpamCheckResult =
  | { outcome: "ok" }
  | { outcome: "silent-drop" }
  | { outcome: "blocked"; response: NextResponse }

const block = (error: string, status = 400) =>
  ({
    outcome: "blocked" as const,
    response: NextResponse.json({ success: false, error }, { status }),
  })

/**
 * Layered anti-spam gate for public POST forms: honeypot, fill-time trap, and per-IP rate limiting.
 * Call this after parsing the JSON body and before validation or database writes.
 */
export function checkPublicFormSpam(
  request: Request,
  body: Record<string, unknown>,
  scope: string,
  limitPerWindow = 5,
): SpamCheckResult {
  const honeypot = body[HONEYPOT_FIELD]
  if (typeof honeypot === "string" && honeypot.trim().length > 0) {
    // Pretend success so bots cannot tell the submission was discarded.
    return { outcome: "silent-drop" }
  }

  const verdict = consumeRateLimit(`${scope}:${getClientIp(request)}`, limitPerWindow)
  if (!verdict.allowed) {
    return {
      outcome: "blocked",
      response: tooManySubmissions(
        "Terlalu banyak pengiriman dari jaringan ini. Silakan coba lagi beberapa menit lagi.",
        verdict.retryAfterSeconds,
      ),
    }
  }

  const elapsed = Number(body[FORM_ELAPSED_FIELD])
  if (!Number.isFinite(elapsed) || elapsed < 0 || elapsed > MAX_FORM_AGE_MS) {
    return block("Formulir tidak valid. Muat ulang halaman lalu coba lagi.")
  }
  if (elapsed < MIN_FILL_TIME_MS) {
    return block("Formulir terkirim terlalu cepat. Tunggu sebentar lalu coba lagi.")
  }

  return { outcome: "ok" }
}
