import { screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { mockApi, renderApp } from "@/test/utils"
import { PasswordForm } from "./profile-form"

describe("PasswordForm", () => {
  async function fill(confirm: string) {
    const view = renderApp(<PasswordForm />)
    await view.user.type(screen.getByLabelText("Current password"), "password123")
    await view.user.type(screen.getByLabelText("New password"), "newpassword456")
    await view.user.type(screen.getByLabelText("Confirm new password"), confirm)
    await view.user.click(
      screen.getByRole("button", { name: "Change password" })
    )
  }

  it("does not send mismatched passwords", async () => {
    const api = mockApi({})

    await fill("something-else")

    expect(screen.getByRole("alert").textContent).toBe(
      "New passwords do not match."
    )
    expect(api.calls).toHaveLength(0)
  })

  it("confirms a change and clears the fields", async () => {
    mockApi({ "POST /users/me/password": { status: 204 } })

    await fill("newpassword456")

    expect(await screen.findByText("Password changed.")).toBeTruthy()
    const current = screen.getByLabelText("Current password") as HTMLInputElement
    expect(current.value).toBe("")
  })
})
