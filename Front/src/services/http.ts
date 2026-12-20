import { clearTokens, getToken } from '@/lib/storage'

const apiOrigin = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
export const apiBases = { account: apiOrigin, travel: `${apiOrigin}/api` }
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message)
  }
}
export function normalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalize)
  if (value && typeof value === 'object') {
    const object = value as Record<string, unknown>
    if (Array.isArray(object.$values)) return object.$values.map(normalize)
    return Object.fromEntries(
      Object.entries(object).map(([key, item]) => [
        key.charAt(0).toLowerCase() + key.slice(1),
        normalize(item),
      ]),
    )
  }
  return value
}
function errorMessage(data: unknown, fallback: string): string {
  if (typeof data === 'string') return data.slice(0, 500) || fallback
  if (!data || typeof data !== 'object') return fallback
  const body = data as Record<string, unknown>
  if (typeof body.detail === 'string') return body.detail
  if (Array.isArray(body.detail))
    return (
      body.detail
        .map((item) =>
          typeof item === 'object' && item
            ? String((item as Record<string, unknown>).msg || '')
            : String(item),
        )
        .filter(Boolean)
        .join('؛ ') || fallback
    )
  if (body.errors && typeof body.errors === 'object')
    return Object.values(body.errors).flat().join('؛ ')
  return String(body.message || body.title || fallback)
}
export async function request<T>(
  service: keyof typeof apiBases,
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')
  const token = getToken()
  if (token && !path.startsWith('/auth/')) headers.set('Authorization', `Bearer ${token}`)
  let response: Response
  try {
    response = await fetch(`${apiBases[service]}${path}`, {
      ...options,
      headers,
      signal: options.signal ?? AbortSignal.timeout(20000),
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new Error('ارتباط با سرور برقرار نشد. اتصال و آدرس سرویس را بررسی و دوباره تلاش کنید.')
  }
  const text = await response.text()
  let data: unknown = text
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    /* Some Theme endpoints return text or an empty body. */
  }
  if (!response.ok) {
    if (response.status === 401 && token && !path.startsWith('/auth/')) {
      clearTokens()
      window.dispatchEvent(new Event('auth:expired'))
    }
    throw new ApiError(
      errorMessage(
        data,
        response.status === 403
          ? 'اجازهٔ دسترسی به این بخش را ندارید.'
          : `درخواست با خطای ${response.status} مواجه شد.`,
      ),
      response.status,
    )
  }
  return normalize(data) as T
}
export function jsonBody(value: unknown): RequestInit {
  return { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) }
}
export function assetUrl(path?: string) {
  if (!path) return ''
  try {
    const url = new URL(path, `${apiBases.account || window.location.origin}/`)
    if (!['http:', 'https:'].includes(url.protocol)) return ''
    // Legacy APIs can return absolute local URLs. Keep their images on the app origin.
    if (['localhost', '127.0.0.1'].includes(url.hostname) && ['8000', '5041'].includes(url.port)) {
      return `${url.pathname}${url.search}`
    }
    return url.href
  } catch {
    return ''
  }
}
