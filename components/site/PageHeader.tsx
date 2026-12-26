import type { ReactNode } from "react"

interface PageHeaderProps {
  eyebrow: string
  title: ReactNode
  lead?: string
  children?: ReactNode
}

export default function PageHeader({ eyebrow, title, lead, children }: PageHeaderProps) {
  return (
    <section className="border-b border-border">
      <div className="container-page grid gap-8 py-14 sm:py-16 lg:grid-cols-12 lg:items-end lg:py-20">
        <div className="lg:col-span-8">
          <p className="eyebrow text-accent">{eyebrow}</p>
          <h1 className="mt-5 font-serif text-4xl leading-[1.02] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          {lead && (
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {lead}
            </p>
          )}
        </div>
        {children && <div className="lg:col-span-4 lg:justify-self-end">{children}</div>}
      </div>
    </section>
  )
}
