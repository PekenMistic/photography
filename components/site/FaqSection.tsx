import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { defaultFaqs } from "@/lib/site"
import type { FaqData } from "@/lib/content"

export default function FaqSection({ faqs }: { faqs: FaqData[] }) {
  const items: { id: string; question: string; answer: string }[] =
    faqs.length > 0 ? faqs : [...defaultFaqs]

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
          <Accordion type="single" collapsible defaultValue={items[0]?.id ? `faq-${items[0].id}` : undefined}>
            {items.map((faq) => (
              <AccordionItem key={faq.id} value={`faq-${faq.id}`}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}
