import { ApiError } from "./api-error"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
).replace(/\/+$/, "")

const CSRF_HEADER = "X-CSRF-Token"
const CSRF_ERROR = "CSRF validation failed"
const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"]

// The backend does not require a CSRF token on these (no session yet)
const CSRF_EXEMPT_PATHS = ["/users", "/users/login", "/users/token"]

// These replace or remove the session cookie, so the CSRF token changes
const SESSION_PATHS = [
  "/users/login",
  "/users/logout",
  "/users/me/password",
]

interface RequestOptions extends RequestInit {
  params?: Record<string, string>
}

// The CSRF token is kept in memory only, never in browser storage
let csrfToken: string | null = null
let csrfRequest: Promise<string | null> | null = null

// State-changing requests that are still waiting for a response
const pendingRequests = new Map<string, Promise<unknown>>()

function clearCsrfToken() {
  csrfToken = null
  csrfRequest = null
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { params, headers, ...requestOptions } = options

  const url = new URL(
    `${API_BASE_URL}${endpoint}`,
    typeof window === "undefined" ? "http://localhost" : window.location.origin
  )

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, value)
    })
  }

  const method = (requestOptions.method ?? "GET").toUpperCase()
  const path = endpoint.split("?")[0].replace(/\/+$/, "")
  const requestHeaders = new Headers(headers)
  const { body, signal } = requestOptions

  // For FormData the browser must set Content-Type itself
  if (typeof body === "string" && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json")
  }

  const send = () =>
    sendRequest<T>(url.toString(), path, method, requestOptions, requestHeaders)

  // Identical requests made at the same time share one response. Requests that
  // cannot be compared (files) or can be aborted are always sent.
  const canShare =
    !SAFE_METHODS.includes(method) &&
    !signal &&
    (body == null || typeof body === "string")

  if (!canShare) {
    return send()
  }

  const key = JSON.stringify([
    method,
    url.toString(),
    body ?? null,
    [...requestHeaders],
  ])

  const pending = pendingRequests.get(key)
  if (pending) {
    return pending as Promise<T>
  }

  const request = send().finally(() => pendingRequests.delete(key))
  pendingRequests.set(key, request)

  return request
}

async function sendRequest<T>(
  url: string,
  path: string,
  method: string,
  options: RequestInit,
  headers: Headers
): Promise<T> {
  const needsCsrf =
    !SAFE_METHODS.includes(method) && !CSRF_EXEMPT_PATHS.includes(path)

  const attempt = async () => {
    const token = needsCsrf ? await getCsrfToken() : null

    if (token) {
      headers.set(CSRF_HEADER, token)
    } else if (needsCsrf) {
      headers.delete(CSRF_HEADER)
    }

    return safeFetch(url, {
      ...options,
      method,
      headers,
      credentials: "include",
    })
  }

  let response = await attempt()

  // Retry exactly once. The backend rejects a bad CSRF token before running
  // the endpoint, so repeating the request cannot apply a change twice.
  if (needsCsrf && response.status === 403) {
    const errorBody = await response.clone().json().catch(() => null)

    if (errorBody?.detail === CSRF_ERROR) {
      clearCsrfToken()
      response = await attempt()
    }
  }

  if (!response.ok) {
    throw await toApiError(response)
  }

  if (SESSION_PATHS.includes(path)) {
    clearCsrfToken()
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

// Returns null when there is no session cookie
function getCsrfToken(): Promise<string | null> {
  if (csrfToken) {
    return Promise.resolve(csrfToken)
  }

  if (csrfRequest) {
    return csrfRequest
  }

  const request: Promise<string | null> = fetchCsrfToken()
    .then((token) => {
      // Ignore the result if the session changed while we were waiting
      if (csrfRequest === request) {
        csrfToken = token
      }
      return token
    })
    .finally(() => {
      if (csrfRequest === request) {
        csrfRequest = null
      }
    })

  csrfRequest = request

  return request
}

async function fetchCsrfToken(): Promise<string | null> {
  const response = await safeFetch(`${API_BASE_URL}/users/csrf`, {
    credentials: "include",
  })

  if (response.status === 401) {
    return null
  }

  if (!response.ok) {
    throw await toApiError(response)
  }

  const data = (await response.json()) as { csrf_token: string }

  return data.csrf_token
}

async function safeFetch(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init)
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw error
    }

    // status 0: no response (server down, network failure or blocked by CORS)
    throw new ApiError(
      "Unable to reach the server. Check your connection and try again.",
      0,
      error
    )
  }
}

async function toApiError(response: Response): Promise<ApiError> {
  const errorBody = await response.json().catch(() => null)

  return new ApiError(
    getErrorMessage(response.status, errorBody?.detail),
    response.status,
    errorBody
  )
}

function getErrorMessage(status: number, detail: unknown): string {
  if (typeof detail === "string") {
    return detail
  }

  // FastAPI validation errors (422): [{ loc, msg, type }]
  if (Array.isArray(detail) && detail.length > 0) {
    return detail
      .map((item: { loc?: (string | number)[]; msg: string }) => {
        const field = item.loc?.filter((part) => part !== "body").join(".")
        return field ? `${field}: ${item.msg}` : item.msg
      })
      .join("; ")
  }

  const fallbacks: Record<number, string> = {
    401: "Your session has expired. Please log in again.",
    403: "You do not have permission to do that.",
    409: "This conflicts with existing data.",
    422: "Please check the information you entered.",
  }

  return fallbacks[status] ?? "Something went wrong. Please try again."
}
