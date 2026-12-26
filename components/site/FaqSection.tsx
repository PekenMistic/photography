"use client"

import { Plus } from "lucide-react"
import { useDatabase } from "@/lib/database-context"

export default function FaqSection() {
  const { faqs } = useDatabase()

  const activeFaqs = faqs
    .filter((faq) => faq.active)
    .sort((a, b) => a.order - b.order)

  if (activeFaqs.length === 0) return null

  return (
    <section className="py-20 lg:py-28">
      <div className="container-page grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow text-accent">Pertanyaan umum</p>
          <h2 className="mt-4 font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
            Sebelum Anda memesan
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-base">
            Belum menemukan jawabannya? Kirim pesan lewat halaman kontak atau WhatsApp.
          </p>
        </div>

        <div className="border-t border-border lg:col-span-7 lg:col-start-6">
          {activeFaqs.map((faq) => (
            <details key={faq.id} className="group border-b border-border">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left [&::-webkit-details-marker]:hidden">
                <span className="font-serif text-xl tracking-tight text-foreground sm:text-2xl">
                  {faq.question}
                </span>
                <Plus
                  className="h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-45"
                  aria-hidden="true"
                />
              </summary>
              <p className="max-w-2xl pb-6 pr-8 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
