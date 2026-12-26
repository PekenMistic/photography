const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function pad(value: number) {
  return String(value).padStart(2, "0")
}

/** Tanggal hari ini menurut zona waktu pengunjung, dalam format YYYY-MM-DD. */
export function getTodayLocalIsoDate() {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** Tanggal hari ini di UTC, dipakai server agar tidak bergantung zona waktu mesin. */
function getTodayUtcIsoDate() {
  const now = new Date()
  return `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(now.getUTCDate())}`
}

export function isValidEmail(value: string) {
  return value.length <= 255 && EMAIL_PATTERN.test(value)
}

export function isValidIsoDate(value: string) {
  if (!ISO_DATE_PATTERN.test(value)) return false
  const [year, month, day] = value.split("-").map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

/** True bila tanggal ISO sudah lewat dari hari ini (UTC). Hari ini tetap diterima. */
export function isPastIsoDate(value: string) {
  return value < getTodayUtcIsoDate()
}

export function isValidTime(value: string) {
  return TIME_PATTERN.test(value)
}

export function isValidUuid(value: string) {
  return UUID_PATTERN.test(value)
}
