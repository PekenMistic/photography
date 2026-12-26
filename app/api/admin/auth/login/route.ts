import { NextRequest, NextResponse } from "next/server"
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_TTL_SECONDS,
  createAdminSessionToken,
  getAdminCredentials,
  getAdminSessionSecret,
  verifyAdminCredentials,
} from "@/lib/admin-session"

const MAX_ATTEMPTS = 10
const ATTEMPT_WINDOW_MS = 10 * 60 * 1000

type Attempt = { count: number; resetAt: number }

// Best-effort per-instance throttle for credential stuffing; Vercel's edge/firewall can add global limits.
const failedAttempts = new Map<string, Attempt>()

function getClientKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for")
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown"
}

function recordFailure(key: string) {
  const now = Date.now()
  const current = failedAttempts.get(key)
  if (!current || current.resetAt <= now) {
    failedAttempts.set(key, { count: 1, resetAt: now + ATTEMPT_WINDOW_MS })
  } else {
    current.count += 1
  }

  if (failedAttempts.size > 5000) {
    for (const [attemptKey, attempt] of failedAttempts) {
      if (attempt.resetAt <= now) failedAttempts.delete(attemptKey)
    }
  }
}

export async function POST(request: NextRequest) {
  if (!getAdminCredentials() || !getAdminSessionSecret()) {
    return NextResponse.json(
      { success: false, error: "Admin sign-in is not configured on the server." },
      { status: 503 },
    )
  }

  const clientKey = getClientKey(request)
  const now = Date.now()
  const attempt = failedAttempts.get(clientKey)
  if (attempt && attempt.resetAt > now && attempt.count >= MAX_ATTEMPTS) {
    const retryAfter = Math.ceil((attempt.resetAt - now) / 1000)
    return NextResponse.json(
      { success: false, error: "Too many sign-in attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ success: false, error: "Invalid request body." }, { status: 400 })
  }

  const { username, password } = (body ?? {}) as { username?: unknown; password?: unknown }
  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    !username.trim() ||
    !password ||
    username.length > 200 ||
    password.length > 512
  ) {
    return NextResponse.json(
      { success: false, error: "Username and password are required." },
      { status: 400 },
    )
  }

  const valid = await verifyAdminCredentials(username.trim(), password)
  if (!valid) {
    recordFailure(clientKey)
    return NextResponse.json(
      { success: false, error: "Invalid credentials. Please try again." },
      { status: 401 },
    )
  }

  const token = await createAdminSessionToken(username.trim())
  if (!token) {
    return NextResponse.json(
      { success: false, error: "Admin sign-in is not configured on the server." },
      { status: 503 },
    )
  }

  failedAttempts.delete(clientKey)

  const response = NextResponse.json({ success: true })
  response.cookies.set({
    name: ADMIN_SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  })
  return response
}
