export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string> | undefined

  constructor(status: number, message: string, fieldErrors?: Record<string, string>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

let tokenGetter: () => string | null = () => null

/** Wires the API client to the auth session without making `shared` depend on a feature. */
export function configureApi(options: { getToken: () => string | null }): void {
  tokenGetter = options.getToken
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH'
  body?: unknown
  signal?: AbortSignal
}

export async function api<T>(path: string, { method = 'GET', body, signal }: RequestOptions = {}): Promise<T> {
  const token = tokenGetter()
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method,
      signal: signal ?? null,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : null,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(0, 'We couldn’t reach the server. Check your connection and try again.')
  }

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { message?: string; errors?: Record<string, string> } | null
    throw new ApiError(response.status, payload?.message ?? 'Something went wrong. Please try again.', payload?.errors)
  }
  return (await response.json()) as T
}
