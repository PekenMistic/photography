import SmartImage from "@/components/SmartImage"
import { processSteps } from "@/lib/site"

export default function Approach({ priorityImage = false }: { priorityImage?: boolean }) {
  return (
    <section className="border-b border-border bg-muted/40 py-20 lg:py-28">
      <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <p className="eyebrow text-accent">Pendekatan</p>
          <h2 className="mt-4 font-serif text-4xl leading-[1.05] tracking-tight text-foreground sm:text-5xl">
            Tenang di lapangan, teliti di ruang sunting.
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
            Kami tidak memaksakan pose. Sebagian besar waktu dipakai untuk mengamati,
            lalu memotret pada saat yang tepat — ketika orang lupa sedang dilihat.
          </p>

          <figure className="mt-10">
            <div className="relative aspect-[4/5] overflow-hidden border border-border bg-muted">
              <SmartImage
                src="/images/camera.jpg"
                alt="Tangan fotografer mengatur dial kamera di bawah cahaya sore"
                fill
                width={1200}
                height={1500}
                priority={priorityImage}
                sizes="(min-width: 1024px) 35vw, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Fig. 02 — Sebelum sesi dimulai
            </figcaption>
          </figure>
        </div>

        <ol className="lg:col-span-6 lg:col-start-7">
          {processSteps.map((step) => (
            <li
              key={step.number}
              className="grid grid-cols-[2.5rem_1fr] gap-4 border-t border-border py-7 sm:grid-cols-[4rem_1fr] sm:gap-6"
            >
              <span className="font-serif text-2xl leading-none text-accent" aria-hidden="true">
                {step.number}
              </span>
              <div>
                <h3 className="font-serif text-2xl tracking-tight text-foreground sm:text-3xl">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
