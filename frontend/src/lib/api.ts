const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? ''
const TOKEN_KEY = 'mapoint_admin_token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}
export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export class ApiError extends Error {
  status: number
  errors?: Record<string, string[]>
  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

type Options = {
  method?: string
  body?: unknown
  signal?: AbortSignal
  auth?: boolean
}

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  const isForm = options.body instanceof FormData
  if (options.body && !isForm) headers['Content-Type'] = 'application/json'
  if (options.auth) {
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}/api${path}`, {
    method: options.method ?? (options.body ? 'POST' : 'GET'),
    headers,
    body: isForm ? (options.body as FormData) : options.body ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  })

  if (!res.ok) {
    let message = 'Something went wrong. Please try again.'
    let errors: Record<string, string[]> | undefined
    try {
      const data = await res.json()
      if (data?.message) message = data.message
      errors = data?.errors
    } catch {
      /* ignore */
    }
    throw new ApiError(message, res.status, errors)
  }

  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}

/** Turn a stored path into a URL the browser can load. */
export function mediaUrl(url: string | null | undefined): string {
  if (!url) return ''
  if (/^https?:\/\//i.test(url)) {
    if (API_BASE) return url
    try {
      const parsed = new URL(url)
      return `${parsed.pathname}${parsed.search}`
    } catch {
      return url
    }
  }
  if (url.startsWith('/')) return `${API_BASE}${url}`
  return `${API_BASE}/storage/${url}`
}
