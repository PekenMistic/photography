"use client"

import { useRef, useState } from "react"
import { AlertCircle, CheckCircle, Star } from "lucide-react"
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
import TurnstileField from "@/components/site/TurnstileField"
import { ApiError, useDatabase } from "@/lib/database-context"
import { serviceCategories } from "@/lib/site"

const emptyForm = { name: "", email: "", title: "", serviceType: "", content: "", website: "" }
const fieldClass =
  "h-11 rounded-xl border-input bg-background text-sm text-foreground placeholder:text-muted-foreground"

export default function ReviewForm({ turnstileSiteKey }: { turnstileSiteKey?: string }) {
  const { addReview } = useDatabase()
  const [form, setForm] = useState(emptyForm)
  const [rating, setRating] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
  const [errorMessage, setErrorMessage] = useState("")
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [turnstileKey, setTurnstileKey] = useState(0)
  const openedAtRef = useRef<number>(Date.now())

  const update = (field: keyof typeof emptyForm, value: string) =>
    setForm((previous) => ({ ...previous, [field]: value }))

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus("idle")

    if (!form.name.trim() || !form.content.trim() || rating < 1) {
      setStatus("error")
      setErrorMessage("Nama, penilaian, dan ulasan wajib diisi.")
      return
    }

    if (turnstileSiteKey && !turnstileToken) {
      setStatus("error")
      setErrorMessage("Selesaikan verifikasi keamanan terlebih dahulu.")
      return
    }

    setSubmitting(true)
    try {
      await addReview({
        clientName: form.name.trim(),
        email: form.email.trim() || undefined,
        rating,
        title: form.title.trim() || undefined,
        content: form.content.trim(),
        serviceType: form.serviceType || undefined,
        featured: false,
        approved: false,
        website: form.website,
        formElapsedMs: Date.now() - openedAtRef.current,
        turnstileToken: turnstileToken ?? undefined,
      })
      setForm(emptyForm)
      setRating(0)
      setStatus("success")
      openedAtRef.current = Date.now()
    } catch (error) {
      setStatus("error")
      setErrorMessage(
        error instanceof ApiError && (error.status === 400 || error.status === 429)
          ? error.message
          : "Ulasan gagal dikirim. Silakan coba lagi.",
      )
    } finally {
      setSubmitting(false)
      setTurnstileToken(null)
      setTurnstileKey((key) => key + 1)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden"
      >
        <label htmlFor="review-website">Jangan isi kolom ini</label>
        <input
          id="review-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(event) => update("website", event.target.value)}
        />
      </div>

      {status === "success" && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-accent/40 bg-accent/5 p-4 text-sm text-foreground"
        >
          <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent" aria-hidden="true" />
          <p>Terima kasih. Ulasan Anda akan tampil setelah ditinjau oleh studio.</p>
        </div>
      )}

      {status === "error" && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-foreground"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-destructive" aria-hidden="true" />
          <p>{errorMessage}</p>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="review-name">Nama *</Label>
          <Input
            id="review-name"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            autoComplete="name"
            maxLength={255}
            required
            className={fieldClass}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="review-email">Email</Label>
          <Input
            id="review-email"
            type="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            autoComplete="email"
            maxLength={255}
            className={fieldClass}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="review-service">Jenis sesi</Label>
          <Select value={form.serviceType} onValueChange={(value) => update("serviceType", value)}>
            <SelectTrigger id="review-service" className="h-11 rounded-xl border-input bg-background">
              <SelectValue placeholder="Pilih layanan" />
            </SelectTrigger>
            <SelectContent>
              {serviceCategories.map((service) => (
                <SelectItem key={service.name} value={service.name}>
                  {service.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="review-title">Judul ulasan</Label>
          <Input
            id="review-title"
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            maxLength={200}
            placeholder="Ringkas dalam beberapa kata"
            className={fieldClass}
          />
        </div>
      </div>

      <fieldset>
        <legend className="text-sm font-medium leading-none">Penilaian *</legend>
        <div className="mt-2 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <div key={value}>
              <input
                type="radio"
                id={`review-rating-${value}`}
                name="review-rating"
                value={value}
                checked={rating === value}
                onChange={() => setRating(value)}
                className="peer sr-only"
              />
              <label
                htmlFor={`review-rating-${value}`}
                className="inline-flex cursor-pointer items-center justify-center p-1 text-muted-foreground/50 transition-colors hover:text-accent peer-checked:text-accent peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring"
              >
                <Star className="h-6 w-6" fill={value <= rating ? "currentColor" : "none"} aria-hidden="true" />
                <span className="sr-only">{value} bintang</span>
              </label>
            </div>
          ))}
          <span className="ml-2 text-sm text-muted-foreground" aria-live="polite">
            {rating > 0 ? `${rating} dari 5` : "Pilih bintang"}
          </span>
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <Label htmlFor="review-content">Ulasan *</Label>
        <Textarea
          id="review-content"
          value={form.content}
          onChange={(event) => update("content", event.target.value)}
          required
          rows={5}
          maxLength={5000}
          placeholder="Bagaimana pengalaman Anda selama sesi?"
          className="min-h-[120px] resize-y rounded-xl border-input bg-background text-sm text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <TurnstileField key={turnstileKey} siteKey={turnstileSiteKey} onToken={setTurnstileToken} />

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={submitting || (Boolean(turnstileSiteKey) && !turnstileToken)}
          className="btn-accent"
        >
          {submitting ? "Mengirim..." : "Kirim ulasan"}
        </button>
        <p className="text-xs text-muted-foreground">
          Ulasan ditinjau lebih dulu sebelum ditampilkan.
        </p>
      </div>
    </form>
  )
}
