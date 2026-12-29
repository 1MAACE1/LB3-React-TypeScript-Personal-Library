const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

export type ApiErrorPayload = {
  code?: string
  message?: string
  fields?: Record<string, string>
}

export class ApiError extends Error {
  status: number
  error?: ApiErrorPayload

  constructor(status: number, error?: ApiErrorPayload) {
    super(error?.message ?? `Ошибка API: ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.error = error
  }
}

export async function apiFetch<T>(
  path: string,
  accessToken: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
      ...init.headers,
    },
  })

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(response.status, payload?.error)
  }

  return payload.data as T
}