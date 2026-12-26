export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  // Konten dari database (judul artikel, ulasan) bisa memuat "</script>"; escape agar tidak menutup tag.
  const json = JSON.stringify(data).replace(/</g, "\\u003c")

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
