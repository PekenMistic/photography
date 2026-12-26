export const ADMIN_SESSION_COOKIE = "mp_admin_session"
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 8

const TOKEN_VERSION = "v1"
const encoder = new TextEncoder()

export type AdminSession = {
  username: string
  expiresAt: number
}

type TokenPayload = {
  sub: string
  iat: number
  exp: number
}

export function getAdminCredentials(): { username: string; password: string } | null {
  const username = (process.env.NEXT_PUBLIC_ADMIN_USER || "").trim()
  const password = process.env.NEXT_PUBLIC_ADMIN_PASS || ""
  if (!username || !password) return null
  return { username, password }
}

export function getAdminSessionSecret(): string | null {
  const secret = process.env.NEXTAUTH_SECRET
  return secret && secret.length > 0 ? secret : null
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> | null {
  if (!value || !/^[A-Za-z0-9_-]+$/.test(value)) return null
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=")
  try {
    const binary = atob(padded)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
    return bytes
  } catch {
    return null
  }
}

async function importSigningKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  )
}

async function sha256(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value)))
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i]
  return diff === 0
}

export async function verifyAdminCredentials(username: string, password: string): Promise<boolean> {
  const credentials = getAdminCredentials()
  if (!credentials) return false

  // Compare fixed-length digests so neither value's length or prefix leaks through timing.
  const [inputUser, expectedUser, inputPass, expectedPass] = await Promise.all([
    sha256(username),
    sha256(credentials.username),
    sha256(password),
    sha256(credentials.password),
  ])
  const userMatches = timingSafeEqualBytes(inputUser, expectedUser)
  const passMatches = timingSafeEqualBytes(inputPass, expectedPass)
  return userMatches && passMatches
}

export async function createAdminSessionToken(
  username: string,
  nowMs: number = Date.now(),
): Promise<string | null> {
  const secret = getAdminSessionSecret()
  if (!secret) return null

  const issuedAt = Math.floor(nowMs / 1000)
  const payload: TokenPayload = {
    sub: username,
    iat: issuedAt,
    exp: issuedAt + ADMIN_SESSION_TTL_SECONDS,
  }
  const encodedPayload = toBase64Url(encoder.encode(JSON.stringify(payload)))
  const signingInput = `${TOKEN_VERSION}.${encodedPayload}`
  const signature = await crypto.subtle.sign(
    "HMAC",
    await importSigningKey(secret),
    encoder.encode(signingInput),
  )
  return `${signingInput}.${toBase64Url(new Uint8Array(signature))}`
}

export async function verifyAdminSessionToken(
  token: string | undefined | null,
  nowMs: number = Date.now(),
): Promise<AdminSession | null> {
  if (!token) return null
  const secret = getAdminSessionSecret()
  const credentials = getAdminCredentials()
  if (!secret || !credentials) return null

  const parts = token.split(".")
  if (parts.length !== 3 || parts[0] !== TOKEN_VERSION) return null
  const [, encodedPayload, encodedSignature] = parts

  const signature = fromBase64Url(encodedSignature)
  const payloadBytes = fromBase64Url(encodedPayload)
  if (!signature || !payloadBytes) return null

  try {
    const valid = await crypto.subtle.verify(
      "HMAC",
      await importSigningKey(secret),
      signature,
      encoder.encode(`${TOKEN_VERSION}.${encodedPayload}`),
    )
    if (!valid) return null

    const payload = JSON.parse(new TextDecoder().decode(payloadBytes)) as Partial<TokenPayload>
    const nowSeconds = Math.floor(nowMs / 1000)
    if (typeof payload.sub !== "string" || !payload.sub) return null
    if (typeof payload.iat !== "number" || typeof payload.exp !== "number") return null
    if (payload.iat > nowSeconds + 60) return null
    if (payload.exp <= nowSeconds) return null
    if (payload.sub !== credentials.username) return null

    return { username: payload.sub, expiresAt: payload.exp * 1000 }
  } catch {
    return null
  }
}
