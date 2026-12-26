import Link from "next/link"
import { ArrowRight } from "lucide-react"

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[70vh] flex-col justify-center py-20">
      <p className="eyebrow text-accent">404</p>
      <h1 className="mt-4 max-w-2xl font-serif text-4xl leading-[1.03] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
        Halaman ini tidak masuk ke bingkai mana pun.
      </h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
        Alamat yang Anda buka mungkin salah ketik atau sudah dipindahkan.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-sm bg-foreground px-5 py-3 text-sm font-medium text-background transition-colors hover:bg-foreground/85"
        >
          Kembali ke beranda
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          href="/contact"
          className="text-sm font-medium text-foreground underline underline-offset-4 hover:text-accent"
        >
          Hubungi kami
        </Link>
      </div>
    </div>
  )
}
