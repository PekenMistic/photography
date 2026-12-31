import { randomUUID } from "node:crypto"
import { put } from "@vercel/blob"
import { NextResponse, type NextRequest } from "next/server"
import { getAdminSession } from "@/lib/admin-auth"

const MAX_BYTES = 4 * 1024 * 1024
const MEDIA_PREFIX = "studio"

const EXTENSION_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
}

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin")
  const host = request.headers.get("host")
  if (!origin || !host) return false
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

/**
 * Unggah gambar dari panel admin ke Vercel Blob.
 * Penyimpanan bersifat privat; gambar publik disajikan lewat /api/media.
 */
export async function POST(request: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: "Penyimpanan gambar belum dikonfigurasi." }, { status: 503 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get("file")
    const extension = file instanceof File ? EXTENSION_BY_TYPE[file.type] : undefined

    if (!(file instanceof File) || file.size === 0 || !extension) {
      return NextResponse.json(
        { error: "Pilih gambar JPG, PNG, WebP, atau AVIF." },
        { status: 400 },
      )
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Ukuran gambar melebihi 4 MB." }, { status: 413 })
    }

    const pathname = `${MEDIA_PREFIX}/${Date.now()}-${randomUUID().slice(0, 8)}.${extension}`
    const blob = await put(pathname, file, {
      access: "private",
      contentType: file.type,
      addRandomSuffix: false,
      allowOverwrite: false,
    })

    return NextResponse.json({ url: `/api/media/${blob.pathname}`, pathname: blob.pathname })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Gagal mengunggah gambar." }, { status: 500 })
  }
}
