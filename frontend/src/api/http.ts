/**
 * An error response from the backend, which sends every error as a
 * ProblemDetail (RFC 9457). Callers tell errors apart by `status`; `detail`
 * is the backend's own English text, for logs, not for the user.
 */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly detail: string,
  ) {
    super(`HTTP ${status}: ${detail}`)
    this.name = 'ApiError'
  }
}

/** Whether `error` is the backend answering with `status`, e.g. 404 for a product since deleted. */
export const isApiError = (error: unknown, status: number) =>
  error instanceof ApiError && error.status === status

interface ProblemDetail {
  detail?: string
}

/**
 * Calls the backend and returns its JSON body, or undefined for a 204.
 * Throws ApiError for any status outside 2xx.
 */
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })

  if (!response.ok) {
    // A proxy or server crash may answer with no ProblemDetail at all.
    const problem: ProblemDetail = await response.json().catch(() => ({}))
    throw new ApiError(response.status, problem.detail ?? response.statusText)
  }

  if (response.status === 204) return undefined as T
  return response.json()
}
