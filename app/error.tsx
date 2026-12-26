"use client"

import { useEffect } from "react"
import Link from "next/link"
import { RotateCcw } from "lucide-react"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="container-page flex min-h-[70vh] flex-col justify-center py-20">
      <p className="eyebrow text-accent">Terjadi kesalahan</p>
      <h1 className="mt-4 max-w-2xl font-serif text-4xl leading-[1.03] tracking-tight text-foreground sm:text-5xl">
        Halaman ini gagal dimuat.
      </h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
        Sesuatu berjalan tidak seperti seharusnya. Coba muat ulang halaman; bila masih
        gagal, hubungi kami lewat halaman kontak.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-sm bg-foreground px-5 py-3 text-sm font-medium text-background transition-colors hover:bg-foreground/85"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Coba lagi
        </button>
        <Link
          href="/"
          className="text-sm font-medium text-foreground underline underline-offset-4 hover:text-accent"
        >
          Kembali ke beranda
        </Link>
      </div>
    </div>
  )
}
