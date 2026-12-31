"use client"

import { useCallback, useEffect, useState } from "react"
import { useDropzone, type FileRejection } from "react-dropzone"
import { AlertCircle, ImageUp } from "lucide-react"
import { cn } from "@/lib/utils"

const DEFAULT_ACCEPT = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "image/avif": [".avif"],
}

/**
 * Zona unggah satu gambar untuk panel admin: klik atau tarik berkas.
 * Pemanggil menerima File lalu bertanggung jawab mengunggah ke server.
 */
export function FileUpload({
  onFileSelect,
  maxSizeMb = 4,
  disabled = false,
  hint,
  compact = false,
  className,
}: {
  onFileSelect: (file: File) => void
  maxSizeMb?: number
  disabled?: boolean
  hint?: string
  compact?: boolean
  className?: string
}) {
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (disabled) {
      setFile(null)
      setError(null)
    }
  }, [disabled])

  const handleAccepted = useCallback(
    (accepted: File[]) => {
      const next = accepted[0]
      if (!next) return
      setError(null)
      setFile(next)
      onFileSelect(next)
    },
    [onFileSelect],
  )

  const handleRejected = useCallback(
    (rejections: FileRejection[]) => {
      const code = rejections[0]?.errors[0]?.code
      if (code === "file-too-large") {
        setError(`Ukuran berkas melebihi ${maxSizeMb} MB.`)
      } else if (code === "file-invalid-type") {
        setError("Format tidak didukung. Gunakan JPG, PNG, WebP, atau AVIF.")
      } else {
        setError("Berkas tidak dapat dipilih. Coba lagi.")
      }
    },
    [maxSizeMb],
  )

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    multiple: false,
    noClick: true,
    noKeyboard: true,
    accept: DEFAULT_ACCEPT,
    maxSize: maxSizeMb * 1024 * 1024,
    disabled,
    onDropAccepted: handleAccepted,
    onDropRejected: handleRejected,
  })

  return (
    <div className={cn("w-full", className)}>
      <div
        {...getRootProps()}
        className={cn(
          "relative rounded-xl border border-dashed transition-colors",
          isDragActive ? "border-accent bg-accent/5" : "border-border bg-background/40",
          disabled && "opacity-60",
        )}
      >
        <input {...getInputProps()} aria-label="Pilih berkas gambar" />
        <button
          type="button"
          onClick={open}
          disabled={disabled}
          className={cn(
            "flex w-full items-center gap-4 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            compact ? "px-4 py-3" : "flex-col justify-center px-4 py-7 text-center sm:flex-row sm:text-left",
          )}
        >
          <span className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-accent">
            <ImageUp className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-medium text-foreground">
              {isDragActive ? "Lepaskan gambar di sini" : "Unggah gambar"}
            </span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              {file
                ? `${file.name} · ${(file.size / (1024 * 1024)).toFixed(2)} MB`
                : hint ?? `Tarik berkas ke sini atau klik untuk memilih. Maks. ${maxSizeMb} MB (JPG, PNG, WebP, AVIF).`}
            </span>
          </span>
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 flex items-start gap-1.5 text-xs text-destructive">
          <AlertCircle className="mt-px h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
}
