import { describe, expect, it, vi } from "vitest"
import { mockApi } from "@/test/utils"
import { apiClient } from "./client"

describe("apiClient", () => {
  it("sends the CSRF token on changes and includes cookies", async () => {
    const api = mockApi({ "PATCH /users/me": { body: {} } })

    await apiClient("/users/me", { method: "PATCH", body: "{}" })

    const [call] = api.to("PATCH /users/me")
    expect(new Headers(call.init.headers).get("X-CSRF-Token")).toBe("test-token")
    expect(call.init.credentials).toBe("include")
  })

  it("fetches a new token and retries once after a CSRF failure", async () => {
    const api = mockApi({
      "DELETE /resumes/1": [
        { status: 403, body: { detail: "CSRF validation failed" } },
        { status: 204 },
      ],
    })

    await apiClient("/resumes/1", { method: "DELETE" })

    expect(api.to("DELETE /resumes/1")).toHaveLength(2)
  })

  it("turns validation errors into a readable message", async () => {
    mockApi({
      "GET /x": {
        status: 422,
        body: { detail: [{ loc: ["body", "role"], msg: "Too short" }] },
      },
    })

    await expect(apiClient("/x")).rejects.toMatchObject({
      message: "role: Too short",
      status: 422,
    })
  })

  it("reports an unreachable server", async () => {
    vi.stubGlobal("fetch", async () => {
      throw new TypeError("network down")
    })

    await expect(apiClient("/x")).rejects.toMatchObject({ status: 0 })
  })
})
