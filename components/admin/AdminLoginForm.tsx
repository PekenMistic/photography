"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Shield } from "lucide-react"

export default function AdminLoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter()
  const [credentials, setCredentials] = useState({ username: "", password: "" })
  const [loginError, setLoginError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoginError("")
    setSubmitting(true)

    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      })
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        setLoginError(data?.error || "Invalid credentials. Please try again.")
        return
      }

      router.replace(nextPath)
      router.refresh()
    } catch {
      setLoginError("Could not reach the server. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-luxury-charcoal-900 via-luxury-charcoal-800 to-luxury-charcoal-900 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-luxury-gold-500/15 rounded-full blur-3xl animate-luxury-float" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-luxury-teal-500/10 rounded-full blur-3xl animate-luxury-float" style={{ animationDelay: "2s" }} />
      </div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
        className="relative z-10 w-full max-w-md px-4">
        <div className="bg-white/10 backdrop-blur-2xl border border-white/15 rounded-3xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-luxury-gold-400 to-luxury-gold-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Shield className="w-8 h-8 text-white" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold text-white">Admin Portal</h1>
            <p className="text-white/60 text-sm mt-1">Madiun Photography Management</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-username" className="text-xs font-semibold text-white/60 uppercase tracking-wider">Username</label>
              <input
                id="admin-username"
                name="username"
                type="text"
                autoComplete="username"
                value={credentials.username}
                onChange={event => setCredentials({ ...credentials, username: event.target.value })}
                className="w-full h-11 px-4 bg-white/10 border border-white/15 text-white placeholder:text-white/30 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold-400/50 focus:border-luxury-gold-400/50 transition-all"
                placeholder="Enter username"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="text-xs font-semibold text-white/60 uppercase tracking-wider">Password</label>
              <input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={credentials.password}
                onChange={event => setCredentials({ ...credentials, password: event.target.value })}
                className="w-full h-11 px-4 bg-white/10 border border-white/15 text-white placeholder:text-white/30 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold-400/50 focus:border-luxury-gold-400/50 transition-all"
                placeholder="Enter password"
                required
              />
            </div>
            {loginError && (
              <motion.p
                role="alert"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-red-400 text-sm text-center bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2"
              >
                {loginError}
              </motion.p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 bg-gradient-to-r from-luxury-gold-500 to-luxury-gold-600 hover:from-luxury-gold-600 hover:to-luxury-gold-700 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg flex items-center justify-center gap-2 mt-2 disabled:opacity-60"
            >
              <Shield className="w-4 h-4" aria-hidden="true" />
              {submitting ? "Signing In…" : "Sign In to Dashboard"}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  )
}
