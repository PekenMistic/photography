"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle, Loader2, MessageCircle } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import TurnstileField from "@/components/site/TurnstileField"
import { ApiError, useDatabase } from "@/lib/database-context"
import { getTodayLocalIsoDate, isValidEmail } from "@/lib/form-validation"
import { formatPrice, serviceCategories, whatsappLink } from "@/lib/site"
import type { ServiceData } from "@/lib/content"
import { cn } from "@/lib/utils"

const OTHER_KEY = "other"

type SessionOption = {
  key: string
  label: string
  description?: string | null
  priceFrom?: string | null
  duration?: string | null
  serviceId?: string
}

const STEPS = ["Jenis sesi", "Jadwal & lokasi", "Data diri"] as const

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  time: "",
  location: "",
  guests: "",
  notes: "",
  website: "",
}

const fieldClass =
  "h-11 rounded-xl border-input bg-background text-sm text-foreground placeholder:text-muted-foreground"

export default function BookingWizard({
  services,
  turnstileSiteKey,
  whatsapp,
  initialServiceId,
  initialServiceName,
  onSubmitted,
  className,
}: {
  services: ServiceData[]
  turnstileSiteKey?: string
  whatsapp?: string
  initialServiceId?: string
  initialServiceName?: string
  onSubmitted?: () => void
  className?: string
}) {
  const { addBooking } = useDatabase()

  const options = useMemo<SessionOption[]>(() => {
    const activeServices = services.filter((service) => service.active)
    const list: SessionOption[] =
      activeServices.length > 0
        ? activeServices.map((service) => ({
            key: `service:${service.id}`,
            label: service.name,
            description: service.description,
            priceFrom: service.priceFrom,
            duration: service.duration,
            serviceId: service.id,
          }))
        : serviceCategories.map((category) => ({
            key: `category:${category.name}`,
            label: category.name,
            description: category.description,
          }))

    list.push({
      key: OTHER_KEY,
      label: "Lainnya",
      description: "Ceritakan kebutuhan Anda di langkah terakhir agar kami bisa menyiapkan penawaran.",
    })
    return list
  }, [services])

  const initialOptionKey = useMemo(() => {
    if (initialServiceId) {
      const match = options.find((option) => option.serviceId === initialServiceId)
      if (match) return match.key
    }
    if (initialServiceName) {
      const normalized = initialServiceName.trim().toLowerCase()
      const match = options.find((option) => option.label.toLowerCase() === normalized)
      if (match) return match.key
    }
    return ""
  }, [initialServiceId, initialServiceName, options])

  const [step, setStep] = useState(1)
  const [optionKey, setOptionKey] = useState(initialOptionKey)
  const [otherType, setOtherType] = useState("")
  const [date, setDate] = useState("")
  const [form, setForm] = useState(emptyForm)
  const [minDate, setMinDate] = useState("")

  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [turnstileKey, setTurnstileKey] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
  const [errorMessage, setErrorMessage] = useState("")

  const openedAtRef = useRef<number>(Date.now())
  const stepHeadingRef = useRef<HTMLHeadingElement>(null)
  const initialFocus = useRef(true)

  useEffect(() => {
    setMinDate(getTodayLocalIsoDate())
    openedAtRef.current = Date.now()
  }, [])

  // Pindahkan fokus ke judul langkah agar pembaca layar mengikuti alur.
  useEffect(() => {
    if (initialFocus.current) {
      initialFocus.current = false
      return
    }
    stepHeadingRef.current?.focus()
  }, [step])

  const selectedOption = options.find((option) => option.key === optionKey)

  const update = (field: keyof typeof emptyForm, value: string) =>
    setForm((previous) => ({ ...previous, [field]: value }))

  const fail = (message: string): false => {
    setStatus("error")
    setErrorMessage(message)
    return false
  }

  const validateStep = (): boolean => {
    if (step === 1) {
      if (!optionKey) return fail("Pilih salah satu jenis sesi terlebih dahulu.")
      if (optionKey === OTHER_KEY && otherType.trim().length < 2) {
        return fail("Tuliskan jenis sesi yang Anda inginkan.")
      }
      return true
    }

    if (step === 2) {
      if (!date) return fail("Tanggal acara wajib diisi.")
      if (date < getTodayLocalIsoDate()) return fail("Tanggal acara tidak boleh sudah lewat.")
      const guests = form.guests.trim()
      if (guests && !/^\d{1,6}$/.test(guests)) {
        return fail("Perkiraan tamu harus berupa angka bulat.")
      }
      return true
    }

    return true
  }

  const goNext = () => {
    setStatus("idle")
    if (!validateStep()) return
    setStep((previous) => Math.min(3, previous + 1))
  }

  const goBack = () => {
    setStatus("idle")
    setStep((previous) => Math.max(1, previous - 1))
  }

  const eventTypeLabel = () => {
    if (!selectedOption) return ""
    if (optionKey === OTHER_KEY) return otherType.trim()
    return selectedOption.serviceId ? selectedOption.label : selectedOption.label
  }

  const resetWizard = () => {
    setStep(1)
    setOptionKey("")
    setOtherType("")
    setDate("")
    setForm(emptyForm)
    setTurnstileToken(null)
    setTurnstileKey((key) => key + 1)
    setStatus("idle")
    setErrorMessage("")
    openedAtRef.current = Date.now()
    initialFocus.current = true
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (step < 3) {
      goNext()
      return
    }

    setStatus("idle")

    if (!form.name.trim()) return fail("Nama lengkap wajib diisi.")
    if (!isValidEmail(form.email.trim())) return fail("Format email tidak valid.")
    if (turnstileSiteKey && !turnstileToken) {
      return fail("Selesaikan verifikasi keamanan terlebih dahulu.")
    }

    const matchedService = options.find((option) => option.key === optionKey && option.serviceId)

    setSubmitting(true)
    try {
      await addBooking({
        clientName: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        eventType: eventTypeLabel(),
        eventDate: date,
        eventTime: form.time || undefined,
        location: form.location.trim() || undefined,
        duration: form.guests.trim() ? `± ${form.guests.trim()} tamu` : undefined,
        notes: form.notes.trim() || undefined,
        serviceId: matchedService?.serviceId,
        status: "pending",
        website: form.website,
        formElapsedMs: Date.now() - openedAtRef.current,
        turnstileToken: turnstileToken ?? undefined,
      })
      setStatus("success")
      setTurnstileToken(null)
      setTurnstileKey((key) => key + 1)
      onSubmitted?.()
    } catch (error) {
      setStatus("error")
      setErrorMessage(
        error instanceof ApiError && (error.status === 400 || error.status === 429)
          ? error.message
          : "Permintaan booking gagal dikirim. Silakan coba lagi atau hubungi kami lewat WhatsApp.",
      )
      setTurnstileToken(null)
      setTurnstileKey((key) => key + 1)
    } finally {
      setSubmitting(false)
    }
  }

  if (status === "success") {
    const confirmationMessage = [
      `Halo Madiun Photography, saya ${form.name.trim() || "ingin bertanya"}.`,
      `Saya baru mengajukan booking ${eventTypeLabel() || "sesi fotografi"} untuk tanggal ${date}.`,
      form.location.trim() ? `Lokasi: ${form.location.trim()}.` : "",
      "Mohon konfirmasi jadwalnya. Terima kasih.",
    ]
      .filter(Boolean)
      .join(" ")

    return (
      <div className={cn("flex flex-col gap-5", className)} role="status">
        <div className="flex items-start gap-3 rounded-2xl border border-accent/40 bg-accent/5 p-5">
          <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent" aria-hidden="true" />
          <div>
            <p className="font-serif text-xl tracking-tight text-foreground">
              Permintaan booking sudah terkirim.
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Kami akan menghubungi Anda melalui WhatsApp atau email untuk konfirmasi jadwal dan
              penawaran. Ingin mempercepat? Kirim pesan lewat WhatsApp dengan ringkasan di bawah.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={whatsappLink(whatsapp, confirmationMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-accent"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Konfirmasi lewat WhatsApp
          </a>
          <button type="button" onClick={resetWizard} className="btn-outline">
            Ajukan jadwal lain
          </button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className={cn("flex flex-col gap-6", className)} noValidate>
      {/* Progres langkah */}
      <div>
        <div className="flex items-center justify-between gap-4">
          <p className="eyebrow text-accent">
            Langkah {step} dari 3
          </p>
          <p className="text-xs text-muted-foreground">{STEPS[step - 1]}</p>
        </div>
        <ol className="mt-2 grid grid-cols-3 gap-2" aria-hidden="true">
          {STEPS.map((label, index) => {
            const stepNumber = index + 1
            const complete = stepNumber < step
            const current = stepNumber === step
            return (
              <li key={label} className="flex flex-col gap-1.5">
                <span
                  className={cn(
                    "h-1 rounded-full transition-colors",
                    current || complete ? "bg-accent" : "bg-border",
                  )}
                />
                <span
                  className={cn(
                    "text-[11px] font-medium uppercase tracking-[0.14em]",
                    current ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {label}
                </span>
              </li>
            )
          })}
        </ol>
      </div>

      {status === "error" && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-foreground"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-destructive" aria-hidden="true" />
          <p>{errorMessage}</p>
        </div>
      )}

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

      {step === 1 && (
        <fieldset className="flex flex-col gap-3">
          <legend className="sr-only">Jenis sesi</legend>
          <h3 ref={stepHeadingRef} tabIndex={-1} className="font-serif text-2xl tracking-tight text-foreground outline-none">
            Sesi seperti apa yang Anda bayangkan?
          </h3>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {options.map((option) => {
              const checked = optionKey === option.key
              return (
                <label
                  key={option.key}
                  className={cn(
                    "relative flex cursor-pointer flex-col gap-1 rounded-xl border p-4 transition-colors",
                    "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-card",
                    checked
                      ? "border-accent bg-accent/5"
                      : "border-border bg-background/40 hover:border-accent/50",
                  )}
                >
                  <input
                    type="radio"
                    name="session-option"
                    value={option.key}
                    checked={checked}
                    onChange={() => setOptionKey(option.key)}
                    className="sr-only"
                  />
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-medium text-foreground">{option.label}</span>
                    {option.priceFrom && formatPrice(option.priceFrom) && (
                      <span className="text-xs text-muted-foreground">{formatPrice(option.priceFrom)}</span>
                    )}
                  </span>
                  {option.description && (
                    <span className="truncate-2 text-xs leading-relaxed text-muted-foreground">
                      {option.description}
                    </span>
                  )}
                  {checked && (
                    <span className="absolute right-3 top-3 h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                  )}
                </label>
              )
            })}
          </div>
          {optionKey === OTHER_KEY && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="booking-other-type">Jenis sesi lainnya *</Label>
              <Input
                id="booking-other-type"
                value={otherType}
                onChange={(event) => setOtherType(event.target.value)}
                maxLength={120}
                placeholder="Mis. foto produk, pertunangan, atau dokumentasi komunitas"
                className={fieldClass}
              />
            </div>
          )}
        </fieldset>
      )}

      {step === 2 && (
        <fieldset className="flex flex-col gap-4">
          <legend className="sr-only">Jadwal dan lokasi</legend>
          <h3 ref={stepHeadingRef} tabIndex={-1} className="font-serif text-2xl tracking-tight text-foreground outline-none">
            Kapan dan di mana acaranya?
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="booking-date">Tanggal acara *</Label>
              <Input
                id="booking-date"
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                min={minDate || undefined}
                required
                className={fieldClass}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="booking-time">Perkiraan waktu</Label>
              <Input
                id="booking-time"
                type="time"
                value={form.time}
                onChange={(event) => update("time", event.target.value)}
                className={fieldClass}
              />
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2">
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
            <div className="flex flex-col gap-2">
              <Label htmlFor="booking-guests">Perkiraan tamu</Label>
              <Input
                id="booking-guests"
                type="number"
                inputMode="numeric"
                min={0}
                value={form.guests}
                onChange={(event) => update("guests", event.target.value)}
                placeholder="Opsional"
                className={fieldClass}
              />
            </div>
            {selectedOption && (
              <div className="flex items-end">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Sesi dipilih: <span className="text-foreground">{eventTypeLabel()}</span>
                  {selectedOption.duration ? ` · ${selectedOption.duration}` : ""}
                </p>
              </div>
            )}
          </div>
        </fieldset>
      )}

      {step === 3 && (
        <fieldset className="flex flex-col gap-4">
          <legend className="sr-only">Data diri dan catatan</legend>
          <h3 ref={stepHeadingRef} tabIndex={-1} className="font-serif text-2xl tracking-tight text-foreground outline-none">
            Terakhir, bagaimana kami menghubungi Anda?
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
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
            <div className="flex flex-col gap-2">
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
            <div className="flex flex-col gap-2 sm:col-span-2">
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
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="booking-notes">Ceritakan kebutuhan Anda</Label>
            <Textarea
              id="booking-notes"
              value={form.notes}
              onChange={(event) => update("notes", event.target.value)}
              rows={4}
              maxLength={5000}
              placeholder="Suasana yang diinginkan, momen penting, atau pertanyaan lain."
              className="min-h-[110px] resize-y rounded-xl border-input bg-background text-sm text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <dl className="grid gap-x-6 gap-y-2 rounded-xl border border-border bg-muted/40 p-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="eyebrow">Sesi</dt>
              <dd className="mt-1 text-foreground">{eventTypeLabel() || "—"}</dd>
            </div>
            <div>
              <dt className="eyebrow">Tanggal</dt>
              <dd className="mt-1 text-foreground">{date || "—"}</dd>
            </div>
            <div>
              <dt className="eyebrow">Lokasi</dt>
              <dd className="mt-1 truncate text-foreground">{form.location.trim() || "—"}</dd>
            </div>
          </dl>

          <TurnstileField key={turnstileKey} siteKey={turnstileSiteKey} onToken={setTurnstileToken} />
        </fieldset>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
        {step > 1 && (
          <button type="button" onClick={goBack} className="btn-outline" disabled={submitting}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali
          </button>
        )}

        {step < 3 ? (
          <button type="submit" className="btn-accent">
            Lanjut
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            className="btn-accent"
            disabled={submitting || (Boolean(turnstileSiteKey) && !turnstileToken)}
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {submitting ? "Mengirim..." : "Kirim permintaan booking"}
          </button>
        )}

        <p className="text-xs text-muted-foreground">Kolom bertanda * wajib diisi.</p>
      </div>
    </form>
  )
}
