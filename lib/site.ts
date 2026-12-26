export const site = {
  name: "Madiun Photography",
  shortName: "Madiun Photography",
  tagline: "Studio fotografi di Madiun",
  description:
    "Studio fotografi di Madiun untuk pernikahan, pre-wedding, potret, keluarga, acara, dan korporat.",
  location: "Kota Madiun, Jawa Timur",
  email: "hello@madiunphotography.com",
  // Dipakai bila pengaturan nomor WhatsApp belum tersimpan di database.
  whatsappFallback: "6285732474034",
} as const

export const navigation = [
  { href: "/", label: "Beranda" },
  { href: "/about", label: "Tentang" },
  { href: "/services", label: "Layanan" },
  { href: "/portfolio", label: "Portofolio" },
  { href: "/pricing", label: "Harga" },
  { href: "/blog", label: "Jurnal" },
  { href: "/contact", label: "Kontak" },
] as const

/** Kategori yang dipakai sebagai filter portofolio dan pilihan jenis sesi. */
export const serviceCategories = [
  {
    name: "Wedding",
    description:
      "Dokumentasi akad, resepsi, dan momen di antara keduanya — dari persiapan hingga tamu terakhir pulang. Kami mengikuti ritme acara tanpa banyak arahan agar suasananya tetap terasa seperti aslinya.",
  },
  {
    name: "Pre-Wedding",
    description:
      "Sesi potret pasangan sebelum hari pernikahan, di lokasi yang dipilih bersama. Waktu yang lapang membuat kami bisa menunggu cahaya dan suasana yang tepat.",
  },
  {
    name: "Portret",
    description:
      "Potret individu, wisuda, dan foto profesional untuk kebutuhan pribadi maupun kerja. Sesi berjalan santai dengan arahan ringan agar hasilnya tetap terasa alami.",
  },
  {
    name: "Keluarga",
    description:
      "Potret keluarga di studio atau di luar ruangan, dengan ritme yang nyaman untuk anak-anak. Kami memberi ruang untuk bermain dan tertawa sebelum bingkai yang tenang diambil.",
  },
  {
    name: "Acara",
    description:
      "Ulang tahun, pertemuan keluarga besar, dan perayaan lain yang layak diingat. Fokus kami pada momen kecil yang sering terlewat: sambutan, tawa, dan pertemuan kembali.",
  },
  {
    name: "Korporat",
    description:
      "Foto tim, produk, dan liputan acara perusahaan untuk kebutuhan komunikasi Anda. Hasilnya diserahkan rapi dan konsisten dengan identitas perusahaan.",
  },
] as const

/**
 * Pertanyaan umum bawaan yang dipakai selama tabel FAQ di panel admin masih kosong.
 * Isinya disusun dari informasi yang sudah tercantum di halaman Harga, Layanan, dan Booking.
 */
export const defaultFaqs = [
  {
    id: "faq-jenis-sesi",
    question: "Jenis sesi apa saja yang bisa dipesan?",
    answer:
      "Ada enam jenis sesi: Wedding, Pre-Wedding, Portret, Keluarga, Acara, dan Korporat. Rincian tiap jenis sesi ada di halaman Layanan, dan semuanya bisa disesuaikan setelah kita berbicara.",
    category: "Layanan",
    order: 1,
    active: true,
  },
  {
    id: "faq-harga",
    question: "Berapa kisaran harga paketnya?",
    answer:
      "Paket Basic mulai Rp 800.000 per sesi, Standard Rp 2.500.000 per acara, dan Premium Rp 5.000.000 per acara. Rincian isi tiap paket ada di halaman Harga; untuk kebutuhan di luar ketiganya kami menyusun penawaran sendiri.",
    category: "Harga",
    order: 2,
    active: true,
  },
  {
    id: "faq-booking",
    question: "Bagaimana cara memesan jadwal?",
    answer:
      "Isi formulir di halaman Booking dengan detail acara Anda. Kami akan membalas lewat WhatsApp atau email untuk konfirmasi jadwal dan penawaran sebelum hari pemotretan.",
    category: "Booking",
    order: 3,
    active: true,
  },
  {
    id: "faq-penyerahan",
    question: "Berapa lama hasil foto diserahkan?",
    answer:
      "Paket Standard mencantumkan penyerahan 5 hari dan Premium 3 hari setelah seleksi, masing-masing dengan jumlah revisi yang tertera di halaman Harga. Perkiraan waktu untuk paket lain kami sampaikan saat konfirmasi booking.",
    category: "Proses",
    order: 4,
    active: true,
  },
  {
    id: "faq-lokasi",
    question: "Apakah melayani lokasi di luar Kota Madiun?",
    answer:
      "Kami berbasis di Kota Madiun dan melayani Madiun serta sekitarnya. Ceritakan rencana lokasi Anda lewat halaman Kontak, lalu kami sampaikan ketersediaan dan penyesuaian biaya perjalanan.",
    category: "Lokasi",
    order: 5,
    active: true,
  },
  {
    id: "faq-galeri",
    question: "Bagaimana hasil foto dibagikan?",
    answer:
      "Setiap paket menyertakan galeri daring yang bisa Anda bagikan ke keluarga. Paket Standard dan Premium juga menyertakan cetak foto dan album.",
    category: "Proses",
    order: 6,
    active: true,
  },
] as const

export const processSteps = [
  {
    number: "01",
    title: "Percakapan awal",
    description:
      "Kita bicarakan acara, suasana yang Anda bayangkan, dan daftar momen yang tidak boleh terlewat.",
  },
  {
    number: "02",
    title: "Hari pemotretan",
    description:
      "Kami hadir lebih awal, bekerja dengan tenang, dan membiarkan momen berjalan alami tanpa banyak arahan.",
  },
  {
    number: "03",
    title: "Seleksi dan penyerahan",
    description:
      "Setiap bingkai diseleksi dan diwarnai satu per satu, lalu dikirim melalui galeri daring yang bisa dibagikan.",
  },
] as const

export const studioValues = [
  "Setiap klien didampingi langsung oleh fotografer",
  "Komunikasi jelas sebelum dan sesudah sesi",
  "Seleksi dan penyuntingan dikerjakan satu per satu",
  "Galeri daring yang mudah dibagikan ke keluarga",
] as const

/** Menyamakan nama kategori dari data lama (Inggris/Indonesia) dengan daftar layanan. */
export function canonicalCategory(value: string | undefined | null) {
  const key = (value || "").toLowerCase().replace(/[^a-z]/g, "")
  const aliases: Record<string, string> = {
    wedding: "Wedding",
    pernikahan: "Wedding",
    prewedding: "Pre-Wedding",
    preweddingphotography: "Pre-Wedding",
    portrait: "Portret",
    portret: "Portret",
    potret: "Portret",
    family: "Keluarga",
    keluarga: "Keluarga",
    event: "Acara",
    events: "Acara",
    acara: "Acara",
    corporate: "Korporat",
    korporat: "Korporat",
  }
  return aliases[key] ?? value ?? ""
}

export function formatWhatsAppNumber(raw: string | undefined | null) {
  const digits = (raw || site.whatsappFallback).replace(/\D/g, "")
  if (digits.startsWith("0")) return `62${digits.slice(1)}`
  if (digits.startsWith("62")) return digits
  return `62${digits}`
}

export function formatDisplayPhone(raw: string | undefined | null) {
  const digits = formatWhatsAppNumber(raw)
  const local = digits.slice(2)
  const groups = [local.slice(0, 3), local.slice(3, 7), local.slice(7)].filter(Boolean)
  return `+62 ${groups.join("-")}`
}

export function whatsappLink(raw: string | undefined | null, message?: string) {
  const number = formatWhatsAppNumber(raw)
  const query = message ? `?text=${encodeURIComponent(message)}` : ""
  return `https://wa.me/${number}${query}`
}

export function formatPrice(value: number | string) {
  const amount = typeof value === "string" ? Number(value) : value
  if (!Number.isFinite(amount)) return null
  return `Rp ${amount.toLocaleString("id-ID")}`
}

export function formatDate(value: string | Date | undefined | null) {
  if (!value) return ""
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return typeof value === "string" ? value : ""
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}
