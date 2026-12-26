import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getAdminSession } from "@/lib/admin-auth"
import AdminLoginForm from "@/components/admin/AdminLoginForm"

export const metadata: Metadata = {
  title: "Masuk Admin | Madiun Photography",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
}

export const dynamic = "force-dynamic"

function safeNextPath(next: string | string[] | undefined): string {
  const value = Array.isArray(next) ? next[0] : next
  if (!value || !value.startsWith("/admin") || value.startsWith("//") || value.includes("\\")) {
    return "/admin"
  }
  if (value === "/admin/login" || value.startsWith("/admin/login?") || value.startsWith("/admin/login/")) {
    return "/admin"
  }
  return value
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: { next?: string | string[] }
}) {
  const nextPath = safeNextPath(searchParams.next)
  const session = await getAdminSession()
  if (session) redirect(nextPath)

  return <AdminLoginForm nextPath={nextPath} />
}
