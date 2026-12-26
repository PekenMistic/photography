"use client"

import { useEffect, useRef, useState } from "react"
import { AlertCircle, CheckCircle } from "lucide-react"
import { getTodayLocalIsoDate, isValidEmail } from "@/lib/form-validation"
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
import { serviceCategories } from "@/lib/site"
import type { ServiceData } from "@/lib/content"

const OTHER_OPTION = "Lainnya"

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  eventType: "",
  date: "",
  time: "",
  location: "",
  guests: "",
  notes: "",
  website: "",
}

const fieldClass =
  "h-11 rounded-sm border-input bg-card text-sm text-foreground placeholder:text-muted-foreground"


export default function BookingForm({
  services,
  turnstileSiteKey,
}: {
  services: ServiceData[]
  turnstileSiteKey?: string
}) {
  const { addBooking } = useDatabase()
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
  const [errorMessage, setErrorMessage] = useState("")
  const [minDate, setMinDate] = useState("")
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [turnstileKey, setTurnstileKey] = useState(0)
  const openedAtRef = useRef<number | null>(null)

  useEffect(() => {
    setMinDate(getTodayLocalIsoDate())
    openedAtRef.current = Date.now()
  }, [])

  const activeServices = services.filter((service) => service.active)
  const options =
    activeServices.length > 0
      ? activeServices.map((service) => ({ value: service.id, label: service.name }))
      : serviceCategories.map((service) => ({ value: service.name, label: service.name }))

  const update = (field: keyof typeof emptyForm, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }))

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus("idle")

    if (!form.name.trim() || !form.email.trim() || !form.eventType || !form.date) {
      setStatus("error")
      setErrorMessage("Nama, email, jenis sesi, dan tanggal wajib diisi.")
      return
    }

    if (!isValidEmail(form.email.trim())) {
      setStatus("error")
      setErrorMessage("Format email tidak valid.")
      return
    }

    if (form.date < getTodayLocalIsoDate()) {
      setStatus("error")
      setErrorMessage("Tanggal acara tidak boleh sudah lewat.")
      return
    }

    const guests = form.guests.trim()
    if (guests && !/^\d{1,6}$/.test(guests)) {
      setStatus("error")
      setErrorMessage("Perkiraan tamu harus berupa angka bulat.")
      return
    }

    if (turnstileSiteKey && !turnstileToken) {
      setStatus("error")
      setErrorMessage("Selesaikan verifikasi keamanan terlebih dahulu.")
      return
    }

    const matchedService = activeServices.find((service) => service.id === form.eventType)

    setSubmitting(true)
    try {
      await addBooking({
        clientName: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        eventType: matchedService ? matchedService.name : form.eventType,
        eventDate: form.date,
        eventTime: form.time || undefined,
        location: form.location.trim() || undefined,
        duration: guests ? `± ${guests} tamu` : undefined,
        notes: form.notes.trim() || undefined,
        serviceId: matchedService?.id,
        status: "pending",
        website: form.website,
        formElapsedMs: Date.now() - (openedAtRef.current ?? Date.now()),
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
          : "Permintaan booking gagal dikirim. Silakan coba lagi atau hubungi kami lewat WhatsApp.",
      )
    } finally {
      setSubmitting(false)
      setTurnstileToken(null)
      setTurnstileKey((key) => key + 1)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8" noValidate>
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden"
      >
        <label htmlFor="booking-website">Jangan isi kolom ini</label>
        <input
          id="booking-website"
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
          className="flex items-start gap-3 border border-accent/40 bg-accent/5 p-4 text-sm text-foreground"
        >
          <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent" aria-hidden="true" />
          <p>
            Permintaan booking sudah terkirim. Kami akan menghubungi Anda melalui WhatsApp atau
            email untuk konfirmasi jadwal.
          </p>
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

      <fieldset className="space-y-5">
        <legend className="eyebrow pb-1">Data diri</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="booking-name">Nama lengkap *</Label>
            <Input
              id="booking-name"
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              autoComplete="name"
              maxLength={255}
              required
              className={fieldClass}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="booking-email">Email *</Label>
            <Input
              id="booking-email"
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
            <Label htmlFor="booking-phone">Nomor WhatsApp</Label>
            <Input
              id="booking-phone"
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
            <Label htmlFor="booking-event-type">Jenis sesi *</Label>
            <Select value={form.eventType} onValueChange={(value) => update("eventType", value)}>
              <SelectTrigger id="booking-event-type" className="h-11 rounded-sm border-input bg-card">
                <SelectValue placeholder="Pilih jenis sesi" />
              </SelectTrigger>
              <SelectContent>
                {options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
                <SelectItem value={OTHER_OPTION}>{OTHER_OPTION}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </fieldset>

      <div
        role="group"
        aria-labelledby="booking-event-heading"
        className="space-y-5 border-t border-border pt-7"
      >
        <h2 id="booking-event-heading" className="eyebrow">
          Detail acara
        </h2>
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="booking-date">Tanggal acara *</Label>
            <Input
              id="booking-date"
              type="date"
              value={form.date}
              onChange={(event) => update("date", event.target.value)}
              min={minDate || undefined}
              required
              className={fieldClass}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="booking-time">Perkiraan waktu</Label>
            <Input
              id="booking-time"
              type="time"
              value={form.time}
              onChange={(event) => update("time", event.target.value)}
              className={fieldClass}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="booking-guests">Perkiraan tamu</Label>
            <Input
              id="booking-guests"
              type="number"
              inputMode="numeric"
              min={0}
              value={form.guests}
              onChange={(event) => update("guests", event.target.value)}
              className={fieldClass}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="booking-location">Lokasi acara</Label>
          <Input
            id="booking-location"
            value={form.location}
            onChange={(event) => update("location", event.target.value)}
            maxLength={500}
            placeholder="Nama gedung, kecamatan, atau kota"
            className={fieldClass}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="booking-notes">Ceritakan kebutuhan Anda</Label>
          <Textarea
            id="booking-notes"
            value={form.notes}
            onChange={(event) => update("notes", event.target.value)}
            rows={5}
            maxLength={5000}
            placeholder="Suasana yang diinginkan, momen penting, atau pertanyaan lain."
            className="min-h-[120px] resize-y rounded-sm border-input bg-card text-sm text-foreground placeholder:text-muted-foreground"
          />
        </div>
      </div>

      <TurnstileField key={turnstileKey} siteKey={turnstileSiteKey} onToken={setTurnstileToken} />

      <div className="flex flex-wrap items-center gap-4 border-t border-border pt-6">
        <button
          type="submit"
          disabled={submitting || (Boolean(turnstileSiteKey) && !turnstileToken)}
          className="inline-flex items-center justify-center rounded-sm bg-foreground px-5 py-3 text-sm font-medium text-background transition-colors hover:bg-foreground/85 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Mengirim..." : "Kirim permintaan booking"}
        </button>
        <p className="text-xs text-muted-foreground">Kolom bertanda * wajib diisi.</p>
      </div>
    </form>
  )
}
