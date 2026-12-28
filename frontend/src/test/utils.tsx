import type { ReactElement } from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { vi } from "vitest"

export const USER = {
  id: 1,
  name: "Asha",
  email: "asha@example.com",
  is_active: true,
}

type Reply = { status?: number; body?: unknown } | "pending"

// Replaces only the network, so the real API client and hooks run.
// Keys look like "GET /users/me"; query strings are ignored.
export function mockApi(routes: Record<string, Reply | Reply[]>) {
  const calls: { key: string; url: URL; init: RequestInit }[] = []
  const all: Record<string, Reply | Reply[]> = {
    "GET /users/me": { body: USER },
    "GET /users/csrf": { body: { csrf_token: "test-token" } },
    ...routes,
  }

  vi.stubGlobal("fetch", async (input: string, init: RequestInit = {}) => {
    const url = new URL(input)
    const key = `${init.method ?? "GET"} ${url.pathname}`
    calls.push({ key, url, init })

    const entry = all[key]
    if (!entry) throw new Error(`Unexpected request: ${key}`)

    // A list gives one reply per call; the last one repeats
    const reply = Array.isArray(entry)
      ? entry.length > 1
        ? entry.shift()!
        : entry[0]
      : entry

    if (reply === "pending") return new Promise<Response>(() => {})

    const { status = 200, body } = reply
    return new Response(status === 204 ? null : JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    })
  })

  return {
    calls,
    to: (key: string) => calls.filter((call) => call.key === key),
  }
}

export function renderApp(ui: ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return {
    user: userEvent.setup(),
    ...render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>),
  }
}
