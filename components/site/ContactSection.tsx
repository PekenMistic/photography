"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { AlertCircle, ArrowUpRight, CheckCircle } from "lucide-react"
import PageHeader from "@/components/site/PageHeader"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ApiError, useDatabase } from "@/lib/database-context"
import TurnstileField from "@/components/site/TurnstileField"
import { isValidEmail } from "@/lib/form-validation"
import { formatDisplayPhone, serviceCategories, site, whatsappLink } from "@/lib/site"

const emptyForm = { name: "", email: "", phone: "", subject: "", message: "", website: "" }

const fieldClass = "h-11 rounded-sm border-input bg-card text-sm text-foreground placeholder:text-muted-foreground"


export default function ContactPage({
  whatsapp: whatsappSetting,
  turnstileSiteKey,
}: {
  whatsapp?: string
  turnstileSiteKey?: string
}) {
  const { addMessage } = useDatabase()

  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
  const [errorMessage, setErrorMessage] = useState("")
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [turnstileKey, setTurnstileKey] = useState(0)
  const openedAtRef = useRef(Date.now())

  const update = (field: keyof typeof emptyForm, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }))

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus("idle")

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus("error")
      setErrorMessage("Nama, email, dan pesan wajib diisi.")
      return
    }

    if (!isValidEmail(form.email.trim())) {
      setStatus("error")
      setErrorMessage("Format email tidak valid.")
      return
    }

    if (turnstileSiteKey && !turnstileToken) {
      setStatus("error")
      setErrorMessage("Selesaikan verifikasi keamanan terlebih dahulu.")
      return
    }

    setSubmitting(true)
    try {
      await addMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        subject: form.subject || "Pesan dari halaman kontak",
        message: form.message.trim(),
        priority: "normal",
        status: "unread",
        website: form.website,
        formElapsedMs: Date.now() - openedAtRef.current,
        turnstileToken: turnstileToken ?? undefined,
      })
      setForm(emptyForm)
      setStatus("success")
      openedAtRef.current = Date.now()
    } catch (err) {
      setStatus("error")
      setErrorMessage(
        err instanceof ApiError && (err.status === 400 || err.status === 429)
          ? err.message
          : "Pesan gagal dikirim. Silakan coba lagi atau hubungi lewat WhatsApp.",
      )
    } finally {
      setSubmitting(false)
      setTurnstileToken(null)
      setTurnstileKey((key) => key + 1)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Kontak"
        title="Hubungi studio fotografi di Madiun."
        lead="Ceritakan momen yang ingin Anda abadikan. Kami membalas melalui WhatsApp atau email."
      />

      <section className="border-b border-border py-14 lg:py-20">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <h2 className="eyebrow text-accent">Info kontak</h2>
            <dl className="mt-5 border-t border-border">
              <div className="border-b border-border py-5">
                <dt className="eyebrow">WhatsApp</dt>
                <dd className="mt-1.5">
                  <a
                    href={whatsappLink(whatsappSetting)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-base text-foreground underline-offset-4 hover:underline"
                  >
                    {formatDisplayPhone(whatsappSetting)}
                  </a>
                </dd>
              </div>
              <div className="border-b border-border py-5">
                <dt className="eyebrow">Email</dt>
                <dd className="mt-1.5">
                  <a
                    href={`mailto:${site.email}`}
                    className="text-base text-foreground underline-offset-4 hover:underline"
                  >
                    {site.email}
                  </a>
                </dd>
              </div>
              <div className="border-b border-border py-5">
                <dt className="eyebrow">Lokasi</dt>
                <dd className="mt-1.5 text-base text-foreground">{site.location}</dd>
              </div>
            </dl>

            <Link
              href="/book"
              className="mt-8 inline-flex items-center gap-1.5 rounded-sm border border-border px-5 py-3 text-sm font-medium text-foreground transition-colors hover:border-foreground"
            >
              Langsung ajukan booking
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <h2 className="eyebrow text-accent">Kirim pesan</h2>

            {status === "success" && (
              <div
                role="status"
                className="mt-5 flex items-start gap-3 border border-accent/40 bg-accent/5 p-4 text-sm text-foreground"
              >
                <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent" aria-hidden="true" />
                <p>Pesan terkirim. Kami akan segera menghubungi Anda kembali.</p>
              </div>
            )}

            {status === "error" && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-3 border border-destructive/40 bg-destructive/5 p-4 text-sm text-foreground"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-destructive" aria-hidden="true" />
                <p>{errorMessage}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
              <div
                aria-hidden="true"
                className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden"
              >
                <label htmlFor="contact-website">Jangan isi kolom ini</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(event) => update("website", event.target.value)}
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="contact-name">Nama lengkap *</Label>
                  <Input
                    id="contact-name"
                    value={form.name}
                    onChange={(event) => update("name", event.target.value)}
                    autoComplete="name"
                    maxLength={255}
                    required
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-email">Email *</Label>
                  <Input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(event) => update("email", event.target.value)}
                    autoComplete="email"
                    maxLength={255}
                    required
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-phone">Nomor telepon</Label>
                  <Input
                    id="contact-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(event) => update("phone", event.target.value)}
                    autoComplete="tel"
                    maxLength={50}
                    placeholder="08xx-xxxx-xxxx"
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-subject">Jenis layanan</Label>
                  <Select value={form.subject} onValueChange={(value) => update("subject", value)}>
                    <SelectTrigger id="contact-subject" className="h-11 rounded-sm border-input bg-card">
                      <SelectValue placeholder="Pilih layanan" />
                    </SelectTrigger>
                    <SelectContent>
                      {serviceCategories.map((service) => (
                        <SelectItem key={service.name} value={service.name}>
                          {service.name}
                        </SelectItem>
                      ))}
                      <SelectItem value="Lainnya">Lainnya</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-message">Pesan *</Label>
                <Textarea
                  id="contact-message"
                  value={form.message}
                  onChange={(event) => update("message", event.target.value)}
                  required
                  rows={6}
                  maxLength={10000}
                  placeholder="Ceritakan kebutuhan fotografi Anda: tanggal, lokasi, dan hal lain yang perlu kami ketahui."
                  className="min-h-[140px] resize-y rounded-sm border-input bg-card text-sm text-foreground placeholder:text-muted-foreground"
                />
              </div>

              <TurnstileField key={turnstileKey} siteKey={turnstileSiteKey} onToken={setTurnstileToken} />

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  disabled={submitting || (Boolean(turnstileSiteKey) && !turnstileToken)}
                  className="inline-flex items-center justify-center rounded-sm bg-foreground px-5 py-3 text-sm font-medium text-background transition-colors hover:bg-foreground/85 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Mengirim..." : "Kirim pesan"}
                </button>
                <p className="text-xs text-muted-foreground">Kolom bertanda * wajib diisi.</p>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  )
}
