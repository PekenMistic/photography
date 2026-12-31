import { get } from "@vercel/blob"
import { NextResponse } from "next/server"

// Hanya gambar yang diunggah admin untuk konten situs yang boleh dibaca publik.
const PUBLIC_MEDIA_PATH = /^studio\/[A-Za-z0-9][A-Za-z0-9._-]*\.(jpe?g|png|webp|avif)$/i

/**
 * Menyajikan gambar studio dari Blob privat. Nama berkas acak dan prefiks
 * dibatasi ketat sehingga hanya aset unggahan admin yang bisa diakses.
 */
export async function GET(_request: Request, { params }: { params: { path: string[] } }) {
  const pathname = params.path.join("/")

  if (!PUBLIC_MEDIA_PATH.test(pathname)) {
    return new NextResponse("Not found", { status: 404 })
  }

  try {
    const result = await get(pathname, { access: "private" })
    if (!result || result.statusCode !== 200) {
      return new NextResponse("Not found", { status: 404 })
    }

    return new NextResponse(result.stream, {
      headers: {
        "Content-Type": result.blob.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch (error) {
    console.error("Media read error:", error)
    return new NextResponse("Not found", { status: 404 })
  }
}
