import { NextResponse, type NextRequest } from "next/server"
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/admin-session"

const LOGIN_PATH = "/admin/login"

function safeAdminPath(value: string | null): string {
  if (!value || !value.startsWith("/admin") || value.startsWith("//") || value.includes("\\")) {
    return "/admin"
  }
  if (value === LOGIN_PATH || value.startsWith(`${LOGIN_PATH}?`) || value.startsWith(`${LOGIN_PATH}/`)) {
    return "/admin"
  }
  return value
}

function redirectTo(request: NextRequest, target: string) {
  const url = request.nextUrl.clone()
  const [pathname, query] = target.split("?")
  url.pathname = pathname
  url.search = query ? `?${query}` : ""
  return NextResponse.redirect(url)
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const session = await verifyAdminSessionToken(request.cookies.get(ADMIN_SESSION_COOKIE)?.value)

  if (pathname === LOGIN_PATH) {
    if (session) {
      return redirectTo(request, safeAdminPath(request.nextUrl.searchParams.get("next")))
    }
    return NextResponse.next()
  }

  if (session) return NextResponse.next()

  const requested = `${pathname}${search}`
  const loginTarget = requested === "/admin" ? LOGIN_PATH : `${LOGIN_PATH}?next=${encodeURIComponent(requested)}`
  return redirectTo(request, loginTarget)
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
}
