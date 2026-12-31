"use client"

import { useState } from "react"
import { AlertCircle, Loader2 } from "lucide-react"
import { FileUpload } from "@/components/ui/file-upload"
import { Input } from "@/components/ui/input"
import SmartImage from "@/components/SmartImage"

/**
 * Kolom gambar untuk panel admin: unggah berkas ke /api/upload atau tempel URL.
 * Dipakai pada formulir portofolio, layanan, dan artikel.
 */
export default function ImageUploadField({
  value,
  onChange,
  label = "Gambar",
  description,
}: {
  value: string
  onChange: (url: string) => void
  label?: string
  description?: string
}) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFileSelect = async (file: File) => {
    setUploading(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.append("file", file)
      const response = await fetch("/api/upload", { method: "POST", body: formData })
      const payload = (await response.json().catch(() => ({}))) as { url?: string; error?: string }
      if (!response.ok || !payload.url) {
        throw new Error(payload.error || "Gagal mengunggah gambar.")
      }
      onChange(payload.url)
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Gagal mengunggah gambar.")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>

      {value && (
        <div className="relative w-full overflow-hidden rounded-xl border border-border bg-muted">
          <SmartImage
            src={value}
            alt="Pratinjau gambar"
            width={480}
            height={300}
            className="aspect-[16/10] w-full object-cover"
          />
        </div>
      )}

      <FileUpload onFileSelect={handleFileSelect} disabled={uploading} compact />

      {uploading && (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          Mengunggah gambar…
        </p>
      )}

      {error && (
        <p role="alert" className="flex items-start gap-1.5 text-xs text-destructive">
          <AlertCircle className="mt-px h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}

      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="https://… atau /images/photo.jpg"
        aria-label={`${label} — URL`}
        className="h-11 rounded-xl border-input bg-background text-sm"
      />
      <p className="text-xs text-muted-foreground">
        {description ?? "Unggah berkas (maks. 4 MB) atau tempel URL gambar."}
      </p>
    </div>
  )
}
