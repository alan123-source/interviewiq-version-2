
import { ApiError } from "./api-error"

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1"

interface RequestOptions extends RequestInit {
  params?: Record<string, string>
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

  const response = await fetch(url.toString(), {
    ...requestOptions,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null)

    throw new ApiError(
      errorBody?.detail ?? "Something went wrong. Please try again.",
      response.status,
      errorBody
    )
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}
