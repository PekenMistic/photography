import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { serviceCategories } from "@/lib/site"

export default function Specialties() {
  return (
    <section id="layanan" className="border-b border-border py-20 lg:py-28">
      <div className="container-page">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-accent">Layanan</p>
            <h2 className="mt-4 font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
              Enam jenis sesi
            </h2>
          </div>
          <Link
            href="/services"
            className="group inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            Detail layanan
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <ul className="mt-12 border-t border-border">
          {serviceCategories.map((service) => (
            <li key={service.name} className="border-b border-border">
              <Link
                href="/services"
                className="group grid grid-cols-1 items-baseline gap-x-8 gap-y-2 py-6 sm:grid-cols-[13rem_1fr_auto]"
              >
                <h3 className="font-serif text-2xl tracking-tight text-foreground transition-colors group-hover:text-accent sm:text-3xl">
                  {service.name}
                </h3>
                <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {service.description}
                </p>
                <ArrowRight
                  className="hidden h-4 w-4 self-center text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-foreground sm:block"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
