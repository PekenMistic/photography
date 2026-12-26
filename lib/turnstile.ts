import { NextResponse } from "next/server"
import { getClientIp } from "@/lib/spam-protection"

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"

/**
 * Turnstile is only enforced when both the public site key and the secret key are configured,
 * so a half-configured deployment cannot lock visitors out of the public forms.
 */
export function isTurnstileConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY)
}

const invalidToken = () =>
  NextResponse.json(
    { success: false, error: "Verifikasi keamanan gagal. Selesaikan pemeriksaan lalu coba lagi." },
    { status: 400 },
  )

/**
 * Verifies the Turnstile token sent with a public form submission.
 * Returns null when verification passes or Turnstile is not configured.
 */
export async function verifyTurnstile(
  request: Request,
  body: Record<string, unknown>,
): Promise<NextResponse | null> {
  if (!isTurnstileConfigured()) return null

  const token = body.turnstileToken
  if (typeof token !== "string" || token.length === 0 || token.length > 2048) {
    return invalidToken()
  }

  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return null

  const params = new URLSearchParams({ secret, response: token })
  const ip = getClientIp(request)
  if (ip !== "unknown") params.set("remoteip", ip)

  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      body: params,
      cache: "no-store",
    })
    if (!response.ok) return invalidToken()

    const result = (await response.json()) as { success?: boolean }
    return result.success === true ? null : invalidToken()
  } catch (error) {
    console.error("Turnstile verification request failed:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Verifikasi keamanan sedang tidak tersedia. Silakan coba lagi beberapa saat lagi.",
      },
      { status: 503 },
    )
  }
}
