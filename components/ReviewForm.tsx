"use client"

import { useState } from "react"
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
import { useDatabase } from "@/lib/database-context"
import { serviceCategories } from "@/lib/site"

const emptyForm = { name: "", email: "", title: "", serviceType: "", content: "" }
const fieldClass = "h-11 rounded-sm border-input bg-card text-sm text-foreground placeholder:text-muted-foreground"

export default function ReviewForm() {
  const { addReview } = useDatabase()
  const [form, setForm] = useState(emptyForm)
  const [rating, setRating] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
  const [errorMessage, setErrorMessage] = useState("")

  const update = (field: keyof typeof emptyForm, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }))

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus("idle")

    if (!form.name.trim() || !form.content.trim() || rating < 1) {
      setStatus("error")
      setErrorMessage("Nama, penilaian, dan ulasan wajib diisi.")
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
      })
      setForm(emptyForm)
      setRating(0)
      setStatus("success")
    } catch {
      setStatus("error")
      setErrorMessage("Ulasan gagal dikirim. Silakan coba lagi.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {status === "success" && (
        <div
          role="status"
          className="flex items-start gap-3 border border-accent/40 bg-accent/5 p-4 text-sm text-foreground"
        >
          <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent" aria-hidden="true" />
          <p>Terima kasih. Ulasan Anda akan tampil setelah ditinjau oleh studio.</p>
        </div>
      )}

      {status === "error" && (
        <div
          role="alert"
          className="flex items-start gap-3 border border-destructive/40 bg-destructive/5 p-4 text-sm text-foreground"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-destructive" aria-hidden="true" />
          <p>{errorMessage}</p>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="review-name">Nama *</Label>
          <Input
            id="review-name"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            autoComplete="name"
            required
            className={fieldClass}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="review-email">Email</Label>
          <Input
            id="review-email"
            type="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            autoComplete="email"
            className={fieldClass}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="review-service">Jenis sesi</Label>
          <Select value={form.serviceType} onValueChange={(value) => update("serviceType", value)}>
            <SelectTrigger id="review-service" className="h-11 rounded-sm border-input bg-card">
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
        <div className="space-y-2">
          <Label htmlFor="review-title">Judul ulasan</Label>
          <Input
            id="review-title"
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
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
                className="inline-flex cursor-pointer items-center justify-center p-1 text-muted-foreground/60 transition-colors hover:text-gold peer-checked:text-accent peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring"
              >
                <Star
                  className="h-6 w-6"
                  fill={value <= rating ? "currentColor" : "none"}
                  aria-hidden="true"
                />
                <span className="sr-only">{value} bintang</span>
              </label>
            </div>
          ))}
          <span className="ml-2 text-sm text-muted-foreground" aria-live="polite">
            {rating > 0 ? `${rating} dari 5` : "Pilih bintang"}
          </span>
        </div>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="review-content">Ulasan *</Label>
        <Textarea
          id="review-content"
          value={form.content}
          onChange={(event) => update("content", event.target.value)}
          required
          rows={5}
          placeholder="Bagaimana pengalaman Anda selama sesi?"
          className="min-h-[120px] resize-y rounded-sm border-input bg-card text-sm text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center rounded-sm bg-foreground px-5 py-3 text-sm font-medium text-background transition-colors hover:bg-foreground/85 disabled:cursor-not-allowed disabled:opacity-60"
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
